/**
 * The wilderness camp, for the 2027 convention theme "Lessons from Israel's
 * History". One world unit is one cubit; +x is east and +z is south.
 *
 * Measured from the text:
 *  - Court 100 x 50 cubits, hangings 5 high, 20 pillars on each long side and
 *    10 on each short side; a 20-cubit gate in the east (Exodus 27:9-18).
 *  - Tabernacle 30 x 10 x 10 cubits: twenty frames of 1.5 a side (Exodus
 *    26:15-25), five pillars at the entrance (26:36-37), four coverings
 *    (26:1-14).
 *  - Altar 5 x 5 x 3 cubits with a horn on each corner (Exodus 27:1-2); the
 *    laver stands between it and the tent (30:18).
 *  - Three tribes camped on each side, Levites nearest (Numbers 2-3).
 *
 * Chosen for the picture, not given in the text: the exact position of the
 * tabernacle inside the court, the shape of the laver and the tents, the size
 * of the pillar, the colours of the skins and goats' hair, and how close the
 * tribes are drawn. The tabernacle's 10-cubit width is worked out from its
 * west-end boards (Exodus 26:22-25).
 */
import {
  ACESFilmicToneMapping, AdditiveBlending, BackSide, BoxGeometry, BufferAttribute, BufferGeometry,
  CanvasTexture, Color, ConeGeometry, CustomBlending, CylinderGeometry, DirectionalLight, DoubleSide,
  Fog, Group, HemisphereLight, InstancedMesh, LatheGeometry, LineBasicMaterial, LineSegments, Mesh,
  MeshStandardMaterial, Object3D, OneFactor, OneMinusSrcAlphaFactor, PCFShadowMap, PerspectiveCamera,
  PlaneGeometry, PointLight, Points, RepeatWrapping, Scene, ShaderMaterial, SphereGeometry, SRGBColorSpace,
  Vector2, Vector3, WebGLRenderer, type Material,
} from "three";

export type StopId = "overview" | "camp" | "gate" | "altar" | "cloud";

export interface CampHandle {
  setNight(night: boolean): void;
  goTo(stop: StopId): void;
  setActive(active: boolean): void;
  dispose(): void;
}

interface Shot { eye: [number, number, number]; look: [number, number, number]; fov: number }

const SHOTS: Record<StopId, { wide: Shot; tall: Shot }> = {
  overview: {
    wide: { eye: [126, 30, 74], look: [-14, 27, 0], fov: 41 },
    tall: { eye: [140, 44, 84], look: [-8, 30, 0], fov: 46 },
  },
  camp: {
    wide: { eye: [166, 128, 160], look: [0, 0, 8], fov: 44 },
    tall: { eye: [190, 170, 195], look: [0, 4, 0], fov: 54 },
  },
  gate: {
    wide: { eye: [92, 9, 9], look: [0, 10, 0], fov: 40 },
    tall: { eye: [98, 12, 9], look: [0, 12, 0], fov: 50 },
  },
  altar: {
    wide: { eye: [44, 8, 13], look: [14, 4.5, 0], fov: 42 },
    tall: { eye: [50, 10, 13], look: [19, 4.5, 0], fov: 56 },
  },
  cloud: {
    wide: { eye: [33, 4.5, 17], look: [-22, 25, -2], fov: 58 },
    tall: { eye: [38, 4.5, 17], look: [-22, 23, 0], fov: 64 },
  },
};

/** Small seeded generator, so the camp is the same on every visit. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
function noise2(x: number, y: number) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Flat where the camp stands, low dunes around it, bare mountains beyond. */
function groundHeight(x: number, z: number) {
  const r = Math.hypot(x, z);
  let dunes = 0, ridge = 0, amp = 1, freq = 0.009;
  for (let i = 0; i < 5; i++) {
    const n = noise2(x * freq + 13.7 * i, z * freq - 7.3 * i);
    ridge += (1 - Math.abs(n * 2 - 1)) * amp;
    amp *= 0.5; freq *= 2.05;
  }
  dunes = noise2(x * 0.022 + 4, z * 0.022) * 7 + noise2(x * 0.07, z * 0.07) * 1.2;
  return dunes * smooth(150, 260, r) + Math.pow(ridge / 1.94, 2.2) * 150 * smooth(290, 560, r);
}

/** A run of cloth hung between pillars: sags at the top and billows per bay. */
function hanging(length: number, bays: number, height: number, billow = 0.4) {
  const g = new PlaneGeometry(length, height, bays * 10, 5);
  const p = g.attributes.position as BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const u = ((p.getX(i) + length / 2) / length) * bays;
    const across = Math.sin(Math.PI * (u - Math.floor(u)));
    const down = 0.5 - p.getY(i) / height;
    p.setZ(i, across * Math.sin(Math.PI * Math.min(1, down * 0.75 + 0.12)) * billow + Math.sin(u * Math.PI * 7) * 0.07 * (0.3 + down));
    p.setY(i, p.getY(i) - across * 0.16 * (1 - down));
  }
  g.computeVertexNormals();
  return g;
}

/** One covering of the tabernacle: up the south side, over, down the north. */
function covering(x0: number, x1: number, grow: number, hem: number) {
  const profile: [number, number][] = [];
  const top = 10 + grow, half = 5 + grow;
  // The slant depends only on height, so an outer layer never dips inside an
  // inner one, whatever their hems.
  const wall = (t: number): [number, number] => { const y = hem + (top - hem) * t; return [half + (1 - y / top) ** 2 * 1.5, y]; };
  for (let i = 0; i <= 8; i++) profile.push(wall(i / 8));
  for (let i = 1; i < 10; i++) { const t = i / 10; profile.push([half - 2 * half * t, top - Math.sin(Math.PI * t) * 0.35]); }
  for (let i = 8; i >= 0; i--) { const [z, y] = wall(i / 8); profile.push([-z, y]); }
  const cols = 40, rows = profile.length;
  const pos: number[] = [], idx: number[] = [];
  for (let c = 0; c <= cols; c++) {
    const u = c / cols, x = x0 + (x1 - x0) * u;
    const fold = Math.sin(u * Math.PI * 20) * 0.07;
    for (let r = 0; r < rows; r++) {
      const [z, y] = profile[r];
      const side = Math.abs(z) > half - 0.01 ? 1 : 0;
      pos.push(x, y - (1 - side) * Math.abs(fold), z + side * Math.sign(z) * fold * (1.6 - y / top));
      if (c < cols && r < rows - 1) {
        const a = c * rows + r, b = a + rows;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  // Back wall, so the tent is closed on the west.
  g.computeVertexNormals();
  return g;
}

/** A low goat-hair tent with a dark opening on its +x end. */
function tentGeometry() {
  const L = 8, W = 6.4, H = 3.6, n = 6, m = 8;
  const pos: number[] = [], col: number[] = [], idx: number[] = [];
  const at = (u: number, v: number): [number, number, number] => {
    const sag = 0.86 + 0.14 * (2 * u - 1) ** 2;
    return [(u - 0.5) * L, H * (1 - Math.abs(v) ** 1.25) * sag + 0.05, (v * W) / 2 * (1 + 0.05 * Math.sin(u * Math.PI))];
  };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    pos.push(...at(i / n, (j / m) * 2 - 1));
    const s = i % 2 ? 0.86 : 1;
    col.push(s, s, s);
    if (i < n && j < m) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  }
  for (const [u, shade] of [[0, 0.7], [0.94, 0.16]] as const) {
    const base = pos.length / 3;
    const y0 = 0.02;
    pos.push((u - 0.5) * L, y0, 0); col.push(shade, shade, shade);
    for (let j = 0; j <= m; j++) { pos.push(...at(u, (j / m) * 2 - 1)); col.push(shade, shade, shade); }
    for (let j = 0; j < m; j++) idx.push(base, base + 1 + j, base + 2 + j);
  }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute("color", new BufferAttribute(new Float32Array(col), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) {
  const el = document.createElement("canvas");
  el.width = w; el.height = h;
  const c = el.getContext("2d");
  if (c) draw(c);
  const t = new CanvasTexture(el);
  if (srgb) t.colorSpace = SRGBColorSpace;
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Blue, purple and scarlet yarn woven with fine linen (Exodus 27:16). */
function wovenTexture() {
  return canvasTexture(256, 256, (c) => {
    c.fillStyle = "#efe6d2"; c.fillRect(0, 0, 256, 256);
    const bands: [string, number, number][] = [
      ["#22409a", 0, 40], ["#efe6d2", 40, 5], ["#5d2a7c", 45, 36], ["#efe6d2", 81, 5], ["#b3202f", 86, 40],
      ["#d9a93a", 126, 4], ["#b3202f", 130, 40], ["#efe6d2", 170, 5], ["#5d2a7c", 175, 36], ["#efe6d2", 211, 5], ["#22409a", 216, 40],
    ];
    for (const [color, y, h] of bands) { c.fillStyle = color; c.fillRect(0, y, 256, h); }
    c.fillStyle = "rgba(239,230,210,.75)";
    for (const y of [20, 106, 150, 236]) for (let x = 8; x < 256; x += 16) {
      c.beginPath(); c.moveTo(x, y - 5); c.lineTo(x + 5, y); c.lineTo(x, y + 5); c.lineTo(x - 5, y); c.fill();
    }
    c.fillStyle = "rgba(0,0,0,.07)";
    for (let x = 0; x < 256; x += 3) c.fillRect(x, 0, 1, 256);
  });
}

const NOISE_GLSL = /* glsl */ `
  float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float a = .5, s = 0.; for(int i=0;i<5;i++){ s += a*n(p); p = p*2.03 + 17.1; a *= .5; } return s; }
`;

function skyMaterial() {
  return new ShaderMaterial({
    side: BackSide, depthWrite: false, fog: false,
    uniforms: { night: { value: 1 }, sun: { value: new Vector3() } },
    vertexShader: `varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `
      uniform float night; uniform vec3 sun; varying vec3 d;
      ${NOISE_GLSL}
      void main(){
        vec3 v = normalize(d); float y = clamp(v.y, 0., 1.);
        vec3 day = mix(vec3(.93,.70,.47), vec3(.42,.55,.68), smoothstep(0.,.20,y));
        day = mix(day, vec3(.075,.21,.42), smoothstep(.12,.52,y));
        day += vec3(.55,.32,.12) * pow(max(dot(v, normalize(sun)),0.), 14.);
        float wisps = smoothstep(.52,.82, fbm(v.xz/(v.y+.16)*vec2(1.3,.7))) * smoothstep(.03,.14,y) * (1.-smoothstep(.22,.42,y));
        day = mix(day, vec3(1.,.86,.72), wisps*.45);
        vec3 dark = mix(vec3(.17,.115,.19), vec3(.035,.05,.135), smoothstep(0.,.24,y));
        dark = mix(dark, vec3(.012,.018,.06), smoothstep(.2,.7,y));
        vec2 g = vec2(atan(v.z,v.x)*70., asin(v.y)*70.); vec2 c = floor(g);
        float s = h(c); vec2 o = fract(g) - vec2(h(c+3.1), h(c+7.7))*.7 - .15;
        float star = step(.90, s) * smoothstep(.16*(s-.86)*9., 0., length(o)) * (0.35+.65*h(c+1.7));
        float milky = fbm(vec2(v.x*3.+v.y*4., v.z*3.-v.y*2.)) * smoothstep(.34,0.,abs(v.y*.75 - v.x*.35 - .42 - v.z*.25));
        dark += vec3(.85,.88,1.) * star * smoothstep(.03,.2,y) + vec3(.10,.09,.16)*milky*smoothstep(.1,.3,y);
        gl_FragColor = vec4(mix(day, dark, night), 1.);
        #include <colorspace_fragment>
      }`,
  });
}

/** The pillar: one upright sheet that always faces the camera. */
function pillarMaterial(scale: number) {
  return new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, fog: false,
    blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    uniforms: { night: { value: 1 }, time: { value: 0 }, scale: { value: scale } },
    vertexShader: `varying vec2 p; void main(){ p = uv;
      vec4 c = modelMatrix * vec4(0.,position.y,0.,1.);
      vec3 toCam = cameraPosition - c.xyz; toCam.y = 0.; toCam = normalize(toCam);
      vec3 right = vec3(toCam.z, 0., -toCam.x);
      gl_Position = projectionMatrix * viewMatrix * vec4(c.xyz + right*position.x, 1.); }`,
    fragmentShader: `
      uniform float night, time, scale; varying vec2 p;
      ${NOISE_GLSL}
      void main(){
        float y = p.y, t = time;
        vec2 q = vec2((p.x-.5)*3.2*scale, y*7.*scale);
        float sway = (fbm(vec2(y*2.4, t*.10)) - .5) * .16 * y;
        float w = mix(.085,.19, pow(y,.8)) + .10*exp(-y*16.);
        float warp = fbm(q*1.1 + vec2(0.,-t*.32));
        float f = fbm(q*1.7 + vec2(warp*1.6, -t*mix(.22,.55,night)) + warp);
        float x = abs(p.x-.5+sway) / w;
        float body = 1. - smoothstep(.15, 1.25, x + (f-.5)*1.5);
        float fade = smoothstep(0.,.03,y) * (1.-smoothstep(.5,.9,y + (f-.5)*.3));
        float a = clamp(body*fade*1.25, 0., 1.);
        float lit = smoothstep(.30,.72, f + (p.x-.5+sway)/w*.16);
        vec3 cloud = mix(vec3(.58,.61,.69), vec3(.95,.95,.96), lit);
        float heat = clamp(body*(.42+f*.95) - y*.22, 0., 1.);
        vec3 fire = mix(vec3(.50,.05,.01), vec3(1.,.36,.05), smoothstep(.12,.5,heat));
        fire = mix(fire, vec3(1.,.80,.36), smoothstep(.46,.80,heat));
        fire = mix(fire, vec3(1.,.97,.84), smoothstep(.78,1.,heat));
        float glow = exp(-pow((p.x-.5+sway*.6)*5.4,2.)) * smoothstep(0.,.05,y)*(1.-smoothstep(.45,1.,y)) * .26;
        vec3 nightCol = fire*a*1.08 + vec3(1.,.38,.10)*glow*(1.-a);
        gl_FragColor = vec4(mix(cloud*a*.96, nightCol, night), a*mix(.95,.80,night));
        #include <colorspace_fragment>
      }`,
  });
}

export function createCamp(canvas: HTMLCanvasElement, opts: { night: boolean; reducedMotion: boolean; onReady: () => void }): CampHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;

  const scene = new Scene();
  const fog = new Fog(0x000000, 190, 760);
  scene.fog = fog;
  const camera = new PerspectiveCamera(40, 1, 1, 1600);
  const rand = rng(1011);
  const disposables: { dispose(): void }[] = [];
  const keep = <T extends { dispose(): void }>(x: T) => { disposables.push(x); return x; };
  const std = (color: string, extra: Partial<ConstructorParameters<typeof MeshStandardMaterial>[0]> = {}) =>
    keep(new MeshStandardMaterial({ color, roughness: 0.92, ...extra }));
  const add = (g: BufferGeometry, m: Material, x = 0, y = 0, z = 0, ry = 0, parent: Object3D = scene) => {
    const mesh = new Mesh(keep(g), m);
    mesh.position.set(x, y, z); mesh.rotation.y = ry;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  // Light -------------------------------------------------------------------
  const sun = new DirectionalLight(0xffffff, 1);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -150, right: 150, top: 120, bottom: -120, near: 20, far: 520 });
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.7;
  const hemi = new HemisphereLight(0xffffff, 0x8a6a48, 1);
  const fireLight = new PointLight(0xff8a3c, 0, 0, 1.25);
  fireLight.position.set(-22, 34, 4);
  const altarLight = new PointLight(0xff7a2c, 0, 90, 1.5);
  altarLight.position.set(25, 7, 0);
  // Stands in for the campfires, so the near sides are not lost at night.
  const campLight = new PointLight(0xffa25a, 0, 0, 1.2);
  campLight.position.set(84, 20, 52);
  scene.add(sun, hemi, fireLight, altarLight, campLight);

  // Sky and ground ------------------------------------------------------------
  const sky = keep(skyMaterial());
  const dome = new Mesh(keep(new SphereGeometry(1200, 32, 20)), sky);
  dome.frustumCulled = false;
  scene.add(dome);

  const grain = keep(canvasTexture(256, 256, (c) => {
    c.fillStyle = "#e9e9e9"; c.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5200; i++) {
      const v = 205 + Math.floor(rand() * 50);
      c.fillStyle = `rgba(${v},${v - 4},${v - 10},.55)`;
      c.fillRect(rand() * 256, rand() * 256, 1 + rand() * 2.4, 1 + rand() * 1.4);
    }
  }));
  grain.repeat.set(90, 90);
  const groundGeo = new PlaneGeometry(1500, 1500, 170, 170);
  groundGeo.rotateX(-Math.PI / 2);
  {
    const p = groundGeo.attributes.position as BufferAttribute;
    const col = new Float32Array(p.count * 3);
    const sand = new Color("#c99a66"), pale = new Color("#dcb586"), rock = new Color("#8a5a41"), c = new Color();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), y = groundHeight(x, z);
      p.setY(i, y);
      c.copy(sand).lerp(pale, noise2(x * 0.03, z * 0.03)).lerp(rock, smooth(8, 60, y));
      // Trodden earth inside the court.
      if (Math.abs(x) < 52 && Math.abs(z) < 27) c.lerp(pale, 0.4);
      c.toArray(col, i * 3);
    }
    groundGeo.setAttribute("color", new BufferAttribute(col, 3));
    groundGeo.computeVertexNormals();
  }
  add(groundGeo, std("#ffffff", { vertexColors: true, map: grain, roughness: 1 })).castShadow = false;

  // Materials -----------------------------------------------------------------
  const linen = std("#f3ead8", { side: DoubleSide, emissive: "#ff9b54", emissiveIntensity: 0 });
  const bronze = std("#a8692f", { metalness: 0.55, roughness: 0.42 });
  const silver = std("#d9d9d6", { metalness: 0.5, roughness: 0.35 });
  const gold = std("#e2ad3b", { metalness: 0.6, roughness: 0.32 });
  const wood = std("#7a5230");
  const woven = keep(wovenTexture());
  const gateCloth = std("#ffffff", { map: woven, side: DoubleSide, emissive: "#ff9b54", emissiveMap: woven, emissiveIntensity: 0 });
  const doorTex = keep(woven.clone());
  const doorCloth = std("#ffffff", { map: doorTex, side: DoubleSide, emissive: "#ff9a45", emissiveMap: doorTex, emissiveIntensity: 0 });
  gateCloth.map!.repeat.set(4, 1);

  // Court ---------------------------------------------------------------------
  const spots: Vector2[] = [];
  for (let i = 0; i < 20; i++) { spots.push(new Vector2(-50 + i * 5, 25), new Vector2(-45 + i * 5, -25)); }
  for (let i = 0; i < 10; i++) { spots.push(new Vector2(-50, -25 + i * 5), new Vector2(50, 25 - i * 5)); }
  const postGeo = keep(new CylinderGeometry(0.2, 0.24, 5.2, 8)), baseGeo = keep(new BoxGeometry(0.95, 0.5, 0.95)), capGeo = keep(new CylinderGeometry(0.34, 0.26, 0.38, 8));
  const o = new Object3D();
  for (const [geo, mat, y] of [[postGeo, bronze, 2.6], [baseGeo, bronze, 0.25], [capGeo, silver, 5.3]] as const) {
    const m = new InstancedMesh(geo, mat, spots.length);
    spots.forEach((s, i) => { o.position.set(s.x, y, s.y); o.rotation.set(0, 0, 0); o.scale.setScalar(1); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.castShadow = m.receiveShadow = true;
    scene.add(keep(m));
  }
  add(hanging(100, 20, 4.8), linen, 0, 2.6, 25);
  add(hanging(100, 20, 4.8), linen, 0, 2.6, -25, Math.PI);
  add(hanging(50, 10, 4.8), linen, -50, 2.6, 0, -Math.PI / 2);
  add(hanging(15, 3, 4.8), linen, 50, 2.6, 17.5, Math.PI / 2);
  add(hanging(15, 3, 4.8), linen, 50, 2.6, -17.5, Math.PI / 2);
  // The gate is drawn aside at one end, so the way in is open.
  add(hanging(15, 3, 4.8), gateCloth, 50, 2.6, -2.5, Math.PI / 2);
  add(hanging(1.5, 1, 4.8, 0.9), gateCloth, 50, 2.6, 9, Math.PI / 2);

  // Cords and pegs, for the court and the tent.
  {
    const pts: number[] = [];
    for (const s of spots) {
      const nx = Math.abs(s.x) === 50 ? Math.sign(s.x) : 0, nz = Math.abs(s.y) === 25 ? Math.sign(s.y) : 0;
      if (s.x === 50 && Math.abs(s.y) < 10) continue;
      pts.push(s.x, 5.2, s.y, s.x + nx * 3.4, 0, s.y + nz * 3.4);
    }
    for (let i = 0; i <= 10; i++) for (const sgn of [1, -1]) pts.push(-30 + i * 3, 5.2, sgn * 6.1, -30 + i * 3, 0, sgn * 10.5);
    const g = keep(new BufferGeometry());
    g.setAttribute("position", new BufferAttribute(new Float32Array(pts), 3));
    scene.add(new LineSegments(g, keep(new LineBasicMaterial({ color: 0x5b4633, transparent: true, opacity: 0.55 }))));
  }

  // Tabernacle, entrance facing east at x = 0 -----------------------------------
  const tent = new Group();
  scene.add(tent);
  const layer = (color: string, front: number, grow: number, hem: number) => add(covering(-30.2 - grow, front, grow, hem), std(color, { side: DoubleSide }), 0, 0, 0, 0, tent);
  // The goats' hair covers the linen on every side and hangs over the front
  // (Exodus 26:7-13), so the linen shows only from inside.
  layer("#4a3f8f", 0.5, 0.05, 1);      // linen with blue, purple and scarlet
  layer("#cbbda4", 1.5, 0.24, 0.05);   // goats' hair
  layer("#97392c", 0.95, 0.44, 1.7);   // rams' skins dyed red
  layer("#6b5340", 0.4, 0.64, 3.2);    // outer covering of skins
  add(new BoxGeometry(0.3, 10.2, 10.6), std("#5d4838"), -30.6, 5.1, 0, 0, tent);
  for (const z of [-4.7, -2.35, 0, 2.35, 4.7]) {
    add(new CylinderGeometry(0.27, 0.3, 9.8, 12), gold, 0.75, 4.95, z, 0, tent);
    add(new BoxGeometry(1, 0.5, 1), bronze, 0.75, 0.25, z, 0, tent);
  }
  const door = hanging(9.6, 4, 9.3, 0.45);
  add(door, doorCloth, 0.1, 5, 0, Math.PI / 2, tent);
  // The gold-covered frames, just visible behind the entrance.
  for (const z of [-5, 5]) add(new BoxGeometry(2, 9.9, 0.3), gold, -0.6, 4.95, z, 0, tent);

  // Altar and laver -------------------------------------------------------------
  add(new BoxGeometry(5, 3, 5), bronze, 25, 1.5, 0);
  add(new BoxGeometry(5.35, 0.28, 5.35), bronze, 25, 1.55, 0);
  add(new BoxGeometry(5.3, 0.3, 5.3), bronze, 25, 3, 0);
  for (const x of [-2.3, 2.3]) for (const z of [-2.3, 2.3]) {
    const horn = add(new ConeGeometry(0.34, 1.15, 8), bronze, 25 + x, 3.65, z);
    horn.rotation.set(Math.sign(z) * 0.22, 0, -Math.sign(x) * 0.22);
  }
  for (const z of [-3, 3]) add(new CylinderGeometry(0.13, 0.13, 8, 8).rotateZ(Math.PI / 2), bronze, 25, 2.05, z);
  const logGeo = new CylinderGeometry(0.22, 0.25, 3.6, 7).rotateZ(Math.PI / 2);
  for (const [dz, ry] of [[-0.9, 0.15], [0.1, -0.2], [1, 0.1]]) add(logGeo.clone(), wood, 25, 3.35, dz, ry);
  logGeo.dispose();
  add(new LatheGeometry([[0, 0], [1.25, 0], [1.15, 0.3], [0.42, 0.55], [0.4, 1.5], [1.3, 1.95], [1.75, 2.6], [1.62, 2.62], [1.2, 2.15], [0, 2.1]].map(([x, y]) => new Vector2(x, y)), 28), bronze, 11, 0, 1);
  add(new CylinderGeometry(1.55, 1.55, 0.02, 28), std("#4c7f96", { roughness: 0.08, metalness: 0.2 }), 11, 2.42, 1);

  // The camp: Levites close in, then three tribes on each side --------------------
  const tents: { x: number; z: number; ry: number; s: number }[] = [];
  const block = (cx: number, cz: number, cols: number, rows: number, dx: number, dz: number) => {
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      if (rand() < 0.07) continue;
      const x = cx + (i - (cols - 1) / 2) * dx + (rand() - 0.5) * 4.4, z = cz + (j - (rows - 1) / 2) * dz + (rand() - 0.5) * 3.6;
      // Openings turned toward the tabernacle, for the picture.
      tents.push({ x, z, ry: Math.atan2(z, -x) + (rand() - 0.5) * 0.5, s: 0.82 + rand() * 0.36 });
    }
  };
  block(0, 44, 7, 1, 14, 9); block(0, -44, 7, 1, 14, 9); block(-69, 0, 1, 4, 14, 12);
  block(68, 16, 1, 1, 12, 9); block(68, -17, 1, 1, 12, 9);
  for (const s of [-1, 0, 1]) {
    block(s * 62, 84, 4, 5, 13.5, 10.5);
    block(s * 62, -84, 4, 5, 13.5, 10.5);
    block(-122, s * 56, 4, 4, 13.5, 10.5);
    block(122, s * 56, 4, 4, 13.5, 10.5);
  }
  // Leave an open way to the gate, and a clear foreground for the camera.
  const kept = tents.filter((t) => !(t.x > 55 && Math.abs(t.z) < 9) && Math.hypot(t.x - 126, t.z - 74) > 21 && Math.hypot(t.x - 98, t.z - 9) > 17);
  const tentMesh = new InstancedMesh(keep(tentGeometry()), std("#ffffff", { vertexColors: true, side: DoubleSide }), kept.length);
  const hues = ["#6d5a49", "#8a745c", "#54453b", "#a08a6e", "#77604c"].map((c) => new Color(c));
  kept.forEach((t, i) => {
    o.position.set(t.x, groundHeight(t.x, t.z), t.z); o.rotation.set(0, t.ry, 0); o.scale.setScalar(t.s); o.updateMatrix();
    tentMesh.setMatrixAt(i, o.matrix);
    tentMesh.setColorAt(i, hues[Math.floor(rand() * hues.length)]);
  });
  tentMesh.castShadow = tentMesh.receiveShadow = true;
  scene.add(keep(tentMesh));

  // Campfires, seen at night.
  const fires = kept.filter((_, i) => i % 4 === 0);
  const fireGeo = keep(new BufferGeometry());
  fireGeo.setAttribute("position", new BufferAttribute(new Float32Array(fires.flatMap((t) => [t.x + Math.cos(t.ry) * 6.5 * t.s, 0.9, t.z - Math.sin(t.ry) * 6.5 * t.s])), 3));
  const fireMat = keep(new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending,
    uniforms: { night: { value: 1 }, time: { value: 0 }, px: { value: 1 } },
    vertexShader: `uniform float px, time; varying float k; void main(){ vec4 m = modelViewMatrix*vec4(position,1.); k = .78+.22*sin(time*7.+position.x*3.1); gl_Position = projectionMatrix*m; gl_PointSize = px*9./-m.z; }`,
    fragmentShader: `uniform float night; varying float k; void main(){ float r = length(gl_PointCoord-.5)*2.; float g = pow(max(0.,1.-r),2.6); gl_FragColor = vec4(mix(vec3(1.,.36,.08),vec3(1.,.88,.6),g)*g*k*night*1.5, 1.); }`,
  }));
  scene.add(new Points(fireGeo, fireMat));

  // Pillar and altar fire ---------------------------------------------------------
  const pillarGeo = keep(new PlaneGeometry(64, 132)); pillarGeo.translate(0, 66, 0);
  const pillarMat = keep(pillarMaterial(1));
  const pillar = new Mesh(pillarGeo, pillarMat);
  pillar.position.set(-24, 9.6, 0); pillar.frustumCulled = false; pillar.renderOrder = 2;
  const flameGeo = keep(new PlaneGeometry(9, 5.6)); flameGeo.translate(0, 2.8, 0);
  const flameMat = keep(pillarMaterial(0.55));
  const flame = new Mesh(flameGeo, flameMat);
  flame.position.set(25, 3.1, 0); flame.renderOrder = 3;
  scene.add(pillar, flame);

  // Day and night -------------------------------------------------------------------
  const DAY = { sun: new Color("#ffd9a3"), hemi: new Color("#a9c4e6"), ground: new Color("#b98a5a"), fog: new Color("#d9ab80") };
  const NIGHT = { sun: new Color("#7f95d8"), hemi: new Color("#3a4688"), ground: new Color("#2c1c1a"), fog: new Color("#1a1326") };
  const sunDay = new Vector3(150, 92, 170), sunNight = new Vector3(-120, 170, 130);
  let mix = opts.night ? 1 : 0, mixTo = mix, shadowSide = -1;
  const applyMix = () => {
    const e = mix * mix * (3 - 2 * mix);
    sky.uniforms.night.value = pillarMat.uniforms.night.value = fireMat.uniforms.night.value = e;
    flameMat.uniforms.night.value = 1;
    sky.uniforms.sun.value.copy(sunDay);
    sun.color.copy(DAY.sun).lerp(NIGHT.sun, e);
    // The light changes direction at the darkest point of the change.
    const side = mix > 0.5 ? 1 : 0;
    sun.intensity = side ? 1.15 * smooth(0.5, 1, mix) : 4.1 * (1 - smooth(0, 0.5, mix));
    if (side !== shadowSide) { shadowSide = side; sun.position.copy(side ? sunNight : sunDay); renderer.shadowMap.needsUpdate = true; }
    hemi.color.copy(DAY.hemi).lerp(NIGHT.hemi, e); hemi.groundColor.copy(DAY.ground).lerp(NIGHT.ground, e);
    hemi.intensity = 1.35 + (0.95 - 1.35) * e;
    fog.color.copy(DAY.fog).lerp(NIGHT.fog, e);
    fireLight.intensity = 760 * e;
    altarLight.intensity = 30 + 190 * e;
    doorCloth.emissiveIntensity = 0.55 * e;
    // Firelight through the cloth.
    linen.emissiveIntensity = 0.16 * e; gateCloth.emissiveIntensity = 0.3 * e;
    campLight.intensity = 400 * e;
    renderer.toneMappingExposure = 0.92 + 0.13 * e;
  };

  // Camera ----------------------------------------------------------------------------
  let stop: StopId = "overview", tall = false;
  const eye = new Vector3(), look = new Vector3(), eyeTo = new Vector3(), lookTo = new Vector3();
  let fov = 40, fovTo = 40, shift = 1, shiftTo = 1, lift = 0, liftTo = 0, yaw = 0, yawTo = 0, w = 1, h = 1;
  const aim = (jump: boolean) => {
    const s = SHOTS[stop][tall ? "tall" : "wide"];
    eyeTo.set(...s.eye); lookTo.set(...s.look); fovTo = s.fov;
    shiftTo = stop === "overview" ? 1 : 0; liftTo = 1 - shiftTo;
    if (jump) { eye.copy(eyeTo); look.copy(lookTo); fov = fovTo; shift = shiftTo; lift = liftTo; }
  };
  const pos = new Vector3(), Y = new Vector3(0, 1, 0);
  const place = () => {
    pos.copy(eye).sub(look).applyAxisAngle(Y, yaw).add(look);
    camera.position.copy(pos); camera.fov = fov; camera.lookAt(look);
    // Behind the headline the camp sits to the right on wide screens and low
    // on phones; on the walk it moves up, clear of the caption.
    camera.setViewOffset(w, h, (tall ? -w * 0.1 : -w * 0.17) * shift, tall ? h * (0.13 * lift - 0.13 * shift) : h * 0.07 * lift, w, h);
    camera.updateProjectionMatrix();
  };

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    w = Math.round(r.width); h = Math.round(r.height);
    const wasTall = tall; tall = w / h < 0.9;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tall ? 2 : 1.75));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    fireMat.uniforms.px.value = h * renderer.getPixelRatio();
    if (wasTall !== tall || eye.lengthSq() === 0) aim(true);
    requestDraw();
  };

  // Drawing -----------------------------------------------------------------------------
  let raf = 0, active = true, disposed = false, last = 0, time = 3, ready = false, skipped = false;
  const moving = () => Math.abs(mixTo - mix) > 0.001 || eye.distanceToSquared(eyeTo) > 0.01 || look.distanceToSquared(lookTo) > 0.01 || Math.abs(yawTo - yaw) > 0.0005;
  const draw = (now: number) => {
    raf = 0;
    if (disposed || !active) return;
    // Half rate while only the fire moves; full rate while the camera does.
    if (!opts.reducedMotion && ready && !moving() && !skipped) { skipped = true; raf = requestAnimationFrame(draw); return; }
    skipped = false;
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
    last = now;
    if (opts.reducedMotion) { mix = mixTo; aim(true); yaw = yawTo; }
    else {
      time += dt;
      mix = mixTo > mix ? Math.min(mixTo, mix + dt / 1.7) : Math.max(mixTo, mix - dt / 1.7);
      const k = 1 - Math.exp(-dt * 2.3);
      eye.lerp(eyeTo, k); look.lerp(lookTo, k); fov += (fovTo - fov) * k; shift += (shiftTo - shift) * k; lift += (liftTo - lift) * k;
      yaw += (yawTo - yaw) * (1 - Math.exp(-dt * 7));
    }
    pillarMat.uniforms.time.value = time; flameMat.uniforms.time.value = time * 2.6; fireMat.uniforms.time.value = time;
    applyMix(); place();
    if (!opts.reducedMotion) fireLight.intensity *= 0.94 + 0.06 * Math.sin(time * 5.1) * Math.sin(time * 3.3);
    renderer.render(scene, camera);
    if (!ready) { ready = true; opts.onReady(); }
    if (!opts.reducedMotion) raf = requestAnimationFrame(draw);
  };
  function requestDraw() { if (!raf && active && !disposed) raf = requestAnimationFrame(draw); }

  // Drag sideways to look around. Vertical swipes still scroll the page.
  let dragX: number | null = null, yawStart = 0;
  const down = (e: PointerEvent) => { if (stop === "overview") return; dragX = e.clientX; yawStart = yawTo; canvas.setPointerCapture(e.pointerId); };
  const move = (e: PointerEvent) => { if (dragX === null) return; yawTo = Math.max(-0.6, Math.min(0.6, yawStart - ((e.clientX - dragX) / w) * 1.6)); requestDraw(); };
  const up = () => { dragX = null; };
  canvas.addEventListener("pointerdown", down); canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  return {
    setNight(night) { mixTo = night ? 1 : 0; requestDraw(); },
    goTo(next) { stop = next; yawTo = 0; aim(false); requestDraw(); },
    setActive(on) { active = on; last = 0; if (on) requestDraw(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } },
    dispose() {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener("pointerdown", down); canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up); canvas.removeEventListener("pointercancel", up);
      disposables.forEach((d) => d.dispose());
      sun.shadow.map?.dispose();
      renderer.dispose();
    },
  };
}
