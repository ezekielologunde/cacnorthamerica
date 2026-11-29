// The regional name used in the site's current copy ("CACNA Latunde Region").
// Change it here, or set NEXT_PUBLIC_REGION_NAME, and every page title,
// description and line of copy that reads it follows. Historical content
// (blog posts, the archive, past-event photo captions) keeps the name it was
// written with and does not read this.
//
// Pure, with no imports, so it works on the server, in the browser and under
// plain `node --test`.

/** The region's name, e.g. "Latunde Region". An empty env value falls back to the default. */
export const REGION_NAME: string = process.env.NEXT_PUBLIC_REGION_NAME || "Latunde Region";

/** A page title with the site suffix, e.g. "Pilgrim Stories | CACNA Latunde Region". */
export function regionTitle(page: string): string {
  return `${page} | CACNA ${REGION_NAME}`;
}
