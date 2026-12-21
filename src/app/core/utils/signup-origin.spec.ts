import { captureOrigin, readOrigin, signupOrigin } from './signup-origin';

const SITE = 'https://beehivemind.tech';

describe('readOrigin', () => {
  it('knows an ad by its click id and keeps only the page', () => {
    expect(readOrigin(`${SITE}/app?gclid=abc&x=1#top`, 'https://www.google.com/')).toEqual({
      signup_channel: 'google_ad',
      signup_page: '/app',
    });
  });

  it('tells a search, another site and no link apart', () => {
    expect(readOrigin(`${SITE}/blog/x`, 'https://www.google.co.uk/')?.signup_channel).toBe('google_search');
    expect(readOrigin(`${SITE}/`, 'https://notgoogle.com/')?.signup_channel).toBe('other');
    expect(readOrigin(`${SITE}/`, '')?.signup_channel).toBe('direct');
  });

  it('says nothing about a reload', () => {
    expect(readOrigin(`${SITE}/auth/register`, `${SITE}/app`)).toBeNull();
  });
});

describe('signupOrigin', () => {
  it('hands nothing over without consent', () => {
    captureOrigin();
    expect(signupOrigin(false)).toEqual({});
    expect(signupOrigin(true).signup_page).toBe(location.pathname);
  });
});
