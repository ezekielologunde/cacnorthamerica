// Videos from past CACNA Holy Land pilgrimages, shown on /pilgrimage/videos.
//
// Add an entry only for a video that is really on YouTube (ideally the church
// channel) and that the people in it agreed to share. Copy the 11-character ID
// from the video's URL; never guess one. Pure, no imports, so
// lib/pilgrimageVideos.test.mjs can run it under plain `node --test`.

export interface PilgrimageVideo {
  title: string;
  /** The 11-character ID from youtube.com/watch?v=<id> or youtu.be/<id>. */
  youtubeId: string;
  description: string;
  /** Leave out when the filming year is not known; the card then says "Past pilgrimage". */
  year?: number;
}

export const PILGRIMAGE_VIDEOS: PilgrimageVideo[] = [
  {
    title: "The passage of Jesus' crucifixion",
    youtubeId: "eUAYyhhSYac",
    description: "Pilgrims walking the narrow passage in Jerusalem where tradition remembers Jesus carrying his cross.",
  },
  {
    title: "The Jesus Tomb",
    youtubeId: "ii8bEz_tKLM",
    description: "Pilgrims gathered in Jerusalem at the site tradition holds as the tomb of Jesus.",
  },
];

export const YOUTUBE_ID_RE = /^[\w-]{11}$/;

export function isYoutubeId(id: unknown): id is string {
  return typeof id === "string" && YOUTUBE_ID_RE.test(id);
}

/** The videos to show: valid IDs only, newest year first. */
export function publishedVideos(videos: readonly PilgrimageVideo[] = PILGRIMAGE_VIDEOS): PilgrimageVideo[] {
  return videos.filter((v) => isYoutubeId(v.youtubeId)).sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
}
