/**
 * A help video: a screen recording under `src/assets/help/`, written by the
 * recorder (`audit/help-videos.mjs`) as `<id>.mp4` with its first frame as
 * `<id>.jpg`. Its own file so the guide can name its videos without carrying
 * the pages' help copy (`page-help.ts`).
 */
export interface HelpVideo {
  /** The file's name and the video's name in analytics: `welcome`, `tutorial-feeding`, `inspections`. */
  id: string;
  src: string;
  /** Said under the player and to a screen reader. */
  title: string;
  poster?: string;
  /** Its length, where `HELP_VIDEO_SECONDS` knows it. */
  seconds?: number;
}

/**
 * How long each recording runs, for the help center's cards and its
 * `VideoObject` data. The recorder prints the length when it writes a file:
 * a video recorded again gets its number changed here.
 */
export const HELP_VIDEO_SECONDS: Record<string, number> = {
  welcome: 77,
  'tutorial-apiary': 55, 'tutorial-feeding': 44, 'tutorial-treatments': 54, 'tutorial-inspection': 65,
  'tutorial-harvest': 40, 'tutorial-costs': 50, 'tutorial-around': 52,
  dashboard: 35, todoList: 23, calendar: 26, apiaries: 49, apiaryCards: 28, apiaryMap: 28, apiaryView: 37,
  beehives: 37, treatments: 45, treatmentSessions: 38, inspections: 61, feeding: 44, harvest: 46,
  financial: 53, profile: 42,
};

export const helpVideo = (id: string, title: string): HelpVideo => ({
  id,
  src: `/assets/help/${id}.mp4`,
  poster: `/assets/help/${id}.jpg`,
  title,
  seconds: HELP_VIDEO_SECONDS[id],
});

/** `0:47`, `1:08`. */
export function videoLength(seconds: number | undefined): string {
  if (!seconds) return '';
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
