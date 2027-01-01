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
  /** Its id on YouTube, where `HELP_VIDEO_YOUTUBE` has one: the players then show YouTube's and not the file. */
  youtube?: string;
}

/**
 * The videos that play from YouTube (brief `YOUTUBE-PLAYER-2026-12-29`):
 * our id to the id in `youtu.be/<id>`. A video without a line plays its file.
 * The copies on YouTube open with a title card and close with a call to try
 * the app, built from the files by the generator in the owner's folder; a
 * video recorded again is uploaded again and gets a new id here.
 *
 * All twenty-three are on YouTube, with the title card and the closing: the
 * first ten (the tour, the seven tutorials, the dashboard, the to-do list)
 * since 2026-12-30, the other thirteen since 2027-01-01.
 */
export const HELP_VIDEO_YOUTUBE: Record<string, string> = {
  welcome: 'jv17xfvgqTU',
  'tutorial-apiary': '1vMRFsOQ__g',
  'tutorial-feeding': 'RElvfg4y53o',
  'tutorial-treatments': 'c-muj3JPkfU',
  'tutorial-inspection': 'R9c3FPUknPk',
  'tutorial-harvest': '8hDhoep1P0M',
  'tutorial-costs': 'HyGjb8qPMuc',
  'tutorial-around': '4mVdqb5JqQs',
  dashboard: 'wcBpd0CiC8Q',
  todoList: 'IvfKgo3tvkU',
  calendar: '_tww2a7SBHM',
  apiaries: 'r4rXWw1EmPQ',
  apiaryCards: 'eCw63yrHOQA',
  apiaryMap: 'WWYyz6BY5zA',
  apiaryView: 'Mu-IEFd0FYY',
  beehives: 'M6Ua9XKgSbE',
  treatments: 'qxOoJX5MM-M',
  treatmentSessions: 'sO7NuAuYD5k',
  inspections: 'SYRwlLChnHc',
  feeding: 'RP0snTS7fpM',
  harvest: 'zhThfilcSbI',
  financial: 'kuAZkRAaEv4',
  profile: 'PAYfbg7Cuas',
};

/** What the title card and the closing add to a video on YouTube. */
export const YOUTUBE_EXTRA_SECONDS = 11;

/**
 * The address of YouTube's player for one video, asked for only once the
 * visitor has pressed play: the cookie-less host, playing at once, and only
 * this channel's videos offered at the end.
 */
export const youtubeEmbedUrl = (key: string): string =>
  `https://www.youtube-nocookie.com/embed/${encodeURIComponent(key)}?autoplay=1&rel=0&playsinline=1`;

/**
 * How long each recording runs, for the help center's cards and its
 * `VideoObject` data. The recorder prints the length when it writes a file:
 * a video recorded again gets its number changed here.
 */
export const HELP_VIDEO_SECONDS: Record<string, number> = {
  welcome: 68,
  'tutorial-apiary': 45, 'tutorial-feeding': 38, 'tutorial-treatments': 47, 'tutorial-inspection': 54,
  'tutorial-harvest': 35, 'tutorial-costs': 42, 'tutorial-around': 48,
  dashboard: 106, todoList: 23, calendar: 43, apiaries: 59, apiaryCards: 29, apiaryMap: 28, apiaryView: 37,
  beehives: 52, treatments: 47, treatmentSessions: 40, inspections: 60, feeding: 41, harvest: 51,
  financial: 50, profile: 39,
};

export function helpVideo(id: string, title: string, youtube: string | undefined = HELP_VIDEO_YOUTUBE[id]): HelpVideo {
  const seconds = HELP_VIDEO_SECONDS[id];
  return {
    id,
    src: `/assets/help/${id}.mp4`,
    poster: `/assets/help/${id}.jpg`,
    title,
    seconds: seconds && youtube ? seconds + YOUTUBE_EXTRA_SECONDS : seconds,
    ...(youtube ? { youtube } : {}),
  };
}

/** `0:47`, `1:08`. */
export function videoLength(seconds: number | undefined): string {
  if (!seconds) return '';
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}
