# Holy Land Pilgrimage 2027 flyer

`pilgrimage-2027.html` is the flyer composition (HTML/CSS, so text stays crisp).
Photos come from `public/images/pilgrimage/` (see `CREDITS.md` there).

Render both sizes to PNG with headless Chrome or Edge (Windows):

```powershell
./scripts/flyer/render.ps1 -OutDir scripts/flyer/out
```

- `pilgrimage-2027.html` renders 1080x1350 (portrait)
- `pilgrimage-2027.html?sq` renders 1080x1080 (square)

The page loads Bricolage Grotesque and Plus Jakarta Sans from Google Fonts, so render
with internet access. Then copy the PNGs to `public/images/` as
`pilgrimage-2027-flyer-portrait.png` and `pilgrimage-2027-flyer-square.png`, and make
the compressed JPGs (quality about 86). `scripts/flyer/out/` is not tracked.

If the date, price, contacts or leaders change, edit the HTML and re-render. Do not add
bank or Zelle details to the flyer.

## Minister portraits

The four ministers' portraits are in `public/images/pilgrimage/ministers/`. L/Evang. Bola Mustapha's `mustapha.jpg` is a crop from the old 2026 flyer: overwrite it with a better square photo and re-render. (If the file is missing, a BM monogram shows instead.) The four crowd photos (`yardenit`, `jordan`, `via-dolorosa`, `western-wall`) are supporting imagery; credits are in `CREDITS.md`.
