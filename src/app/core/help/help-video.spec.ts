import { HELP_VIDEO_SECONDS, helpVideo, YOUTUBE_EXTRA_SECONDS, youtubeEmbedUrl } from './help-video';

describe('helpVideo', () => {
  it('plays its file when it has no id on YouTube', () => {
    // Every video of today has an id, so this is one recorded but not uploaded yet.
    const video = helpVideo('not-uploaded', 'A new page');
    expect(video.youtube).toBeUndefined();
    expect(video.src).toBe('/assets/help/not-uploaded.mp4');
    expect(video.seconds).toBe(HELP_VIDEO_SECONDS['not-uploaded']);
  });

  it('names its YouTube id and counts the title card and the closing in its length', () => {
    const video = helpVideo('feeding', 'Feeding', 'abc-123_XY');
    expect(video.youtube).toBe('abc-123_XY');
    expect(video.seconds).toBe(HELP_VIDEO_SECONDS['feeding'] + YOUTUBE_EXTRA_SECONDS);
    expect(video.poster).toBe('/assets/help/feeding.jpg');
  });

  it('asks the cookie-less host, playing at once, with this channel alone offered afterwards', () => {
    expect(youtubeEmbedUrl('abc-123_XY')).toBe(
      'https://www.youtube-nocookie.com/embed/abc-123_XY?autoplay=1&rel=0&playsinline=1',
    );
  });
});
