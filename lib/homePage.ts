// Choices the front page makes, kept free of runtime imports so `npm test`
// can load them directly (type imports are erased).
import type { BlogPost } from "./blog";
import type { ConventionState, ConventionYear } from "./conventions";

export interface HomeOpening {
  title: string;
  /** Small line above the dates; omitted while registration is simply open. */
  status?: string;
  action: { label: string; href: string; external?: boolean };
}

/** The opening's pictures. The camp belongs to the 2027 theme; any other year
 *  gets a congregation photo. */
export function openingPictures(year: number): { wide: string; tall?: string } {
  return year === 2027
    ? { wide: "/images/convention-2027/camp-night-wide.webp", tall: "/images/convention-2027/camp-night-tall.webp" }
    : { wide: "/images/cac-congregation-worship.jpg" };
}

/** What the first screen says about the convention: open for registration,
 *  save the date, happening now, or just finished. `recapSlug` is only used
 *  when it belongs to the same year, so an old recap never closes a newer one. */
export function homeOpening(
  cy: Pick<ConventionYear, "year" | "href" | "registrationUrl">,
  state: ConventionState,
  recapSlug: string,
): HomeOpening {
  const title = `CACNA Annual Convention ${cy.year}`;
  if (state === "live") return { title, status: "Happening now", action: { label: "Watch online", href: "/online" } };
  if (state === "concluded-recent" || state === "concluded") {
    return {
      title,
      status: "Thank you for coming",
      action: recapSlug.includes(String(cy.year))
        ? { label: "Read the closing message", href: `/blog/${recapSlug}` }
        : { label: "See the convention", href: cy.href },
    };
  }
  if (!cy.registrationUrl) return { title, status: "Save the date", action: { label: "See the details", href: cy.href } };
  return { title, action: { label: "Register", href: cy.registrationUrl, external: /^https?:/.test(cy.registrationUrl) } };
}

/** A post's real picture: its photo, or its video's own thumbnail. */
export function postPicture(p: BlogPost): { url: string } | undefined {
  if (p.image) return { url: p.image.url };
  if (p.video) return { url: `https://i.ytimg.com/vi/${p.video.id}/mqdefault.jpg` };
  return undefined;
}

/** The newest posts that have a picture, plus the newest titles that did not
 *  make it into the pictures, so a post without a photo is never hidden. */
export function homeNews(posts: readonly BlogPost[], pictures = 3, titles = 3) {
  const sorted = [...posts].sort((a, b) => b.dateIso.localeCompare(a.dateIso));
  const withPicture = sorted.filter((p) => postPicture(p)).slice(0, pictures);
  return { withPicture, more: sorted.filter((p) => !withPicture.includes(p)).slice(0, titles) };
}

/** The next few programs, always keeping `keepId` in view while it is upcoming. */
export function homePrograms<T extends { id: string }>(upcoming: readonly T[], keepId: string, count = 4): T[] {
  const first = upcoming.slice(0, count);
  const kept = upcoming.find((e) => e.id === keepId);
  return kept && !first.includes(kept) ? [...first.slice(0, count - 1), kept] : first;
}
