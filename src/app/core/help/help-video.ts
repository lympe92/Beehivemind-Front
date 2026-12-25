/**
 * A help video: a screen recording under `src/assets/help/`, written by the
 * recorder (`audit/help-videos.mjs`) as `<id>.mp4` with its first frame as
 * `<id>.jpg`. Its own file so the guide can name its videos without carrying
 * the pages' help copy (`page-help.ts`).
 */
export interface HelpVideo {
  src: string;
  /** Said under the player and to a screen reader. */
  title: string;
  poster?: string;
}

export const helpVideo = (id: string, title: string): HelpVideo => ({
  src: `/assets/help/${id}.mp4`,
  poster: `/assets/help/${id}.jpg`,
  title,
});
