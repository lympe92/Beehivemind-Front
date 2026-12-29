import { HELP_VIDEO_SECONDS, helpVideo, YOUTUBE_EXTRA_SECONDS, youtubeEmbedUrl } from './help-video';

describe('helpVideo', () => {
  it('plays its file when it has no id on YouTube', () => {
    const video = helpVideo('feeding', 'Feeding', undefined);
    expect(video.youtube).toBeUndefined();
    expect(video.src).toBe('/assets/help/feeding.mp4');
    expect(video.seconds).toBe(HELP_VIDEO_SECONDS['feeding']);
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
