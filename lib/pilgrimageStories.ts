// Published stories from CACNA Holy Land pilgrims, shown on /pilgrimage/stories.
//
// Add an entry ONLY with the pilgrim's written yes to publishing their words
// (the "Share your story" form's consent box, or an email that says so), and
// set approved: true only once the team has read it. Never write, edit or
// combine a quote on a pilgrim's behalf. Pure, no imports, so
// lib/pilgrimageStory.test.mjs can run it under plain `node --test`.

export interface PilgrimageStory {
  /** First name only, or "A pilgrim" if they asked not to be named. */
  name: string;
  /** City or church, only if they gave it. */
  place?: string;
  /** The year they went. */
  year: number;
  /** Their words, as they wrote them. */
  quote: string;
  /** Optional photo under /public, e.g. "/images/pilgrimage/stories/name.jpg", with their permission too. */
  photo?: string;
  /** Must be true for the story to be shown. */
  approved: boolean;
}

export const PILGRIMAGE_STORIES: PilgrimageStory[] = [];

/** The stories to show: approved ones only, newest year first. */
export function approvedStories(stories: readonly PilgrimageStory[] = PILGRIMAGE_STORIES): PilgrimageStory[] {
  return stories.filter((s) => s.approved === true).sort((a, b) => b.year - a.year);
}
