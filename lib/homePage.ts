// Choices the front page makes, kept free of runtime imports so `npm test`
// can load them directly (type imports are erased).
import type { BlogPost } from "./blog";

/** A post's real picture: its photo, or its video's own thumbnail. */
export function postPicture(p: BlogPost): { url: string } | undefined {
  if (p.image) return { url: p.image.url };
  if (p.video) return { url: `https://i.ytimg.com/vi/${p.video.id}/mqdefault.jpg` };
  return undefined;
}

/** The headline up to its subtitle, for a small tile. A colon that leaves only
 *  a word or two is part of the title, so the whole title is kept. */
export function shortTitle(title: string): string {
  const head = title.split(/: | — /)[0].trim();
  return head.split(/\s+/).length >= 3 ? head : title;
}

/** The newest posts that have a picture, plus the newest titles that did not
 *  make it into the pictures, so a post without a photo is never hidden. */
export function homeNews(posts: readonly BlogPost[], pictures = 3, titles = 3) {
  const sorted = [...posts].sort((a, b) => b.dateIso.localeCompare(a.dateIso));
  const withPicture = sorted.filter((p) => postPicture(p)).slice(0, pictures);
  return { withPicture, more: sorted.filter((p) => !withPicture.includes(p)).slice(0, titles) };
}

/** The next few programs, always keeping `keepId` in view while it is upcoming. */
export function homePrograms<T extends { id: string }>(upcoming: readonly T[], keepId: string, count: number): T[] {
  const first = upcoming.slice(0, count);
  const kept = upcoming.find((e) => e.id === keepId);
  return kept && !first.includes(kept) ? [...first.slice(0, count - 1), kept] : first;
}
