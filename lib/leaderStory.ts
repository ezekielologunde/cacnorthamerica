/** A leader's bio is plain text: a blank line starts a new paragraph, and a
 *  last paragraph beginning "Sources:" is a credit line, not part of the story. */
export function parseLeaderStory(bio: string | null): { paragraphs: string[]; sources: string | null } {
  const parts = (bio ?? "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const last = parts.at(-1);
  if (last && /^Sources:/.test(last)) return { paragraphs: parts.slice(0, -1), sources: last };
  return { paragraphs: parts, sources: null };
}

/** The opening of a story, cut at a word so it fits a search result. */
export function storyDescription(bio: string | null, max = 158): string | null {
  const text = parseLeaderStory(bio).paragraphs[0]?.replace(/\s+/g, " ");
  if (!text) return null;
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]+$/, "")}…`;
}
