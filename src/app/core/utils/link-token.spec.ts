import { Location } from '@angular/common';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { forgetLinkToken, takeLinkToken, withoutToken } from './link-token';

describe('withoutToken', () => {
  it('removes only the token and keeps the rest of the address', () => {
    expect(withoutToken('https://beehivemind.tech/auth/reset-password?token=abc')).toBe(
      'https://beehivemind.tech/auth/reset-password',
    );
    expect(withoutToken('https://beehivemind.tech/auth/invite?utm_source=mail&token=abc&gclid=1#x')).toBe(
      'https://beehivemind.tech/auth/invite?utm_source=mail&gclid=1#x',
    );
    expect(withoutToken('/auth/confirmation?token=abc')).toBe('/auth/confirmation');
  });

  it('leaves an address without a token as it is', () => {
    expect(withoutToken('https://beehivemind.tech/pricing?utm_source=x')).toBe('https://beehivemind.tech/pricing?utm_source=x');
    expect(withoutToken('')).toBe('');
  });
});

describe('takeLinkToken', () => {
  const KEY = 'bhm_test_link_token';

  function setup(token: string | null, path: string) {
    const route = { snapshot: { queryParamMap: convertToParamMap(token ? { token } : {}) } } as ActivatedRoute;
    const replaced: string[] = [];
    const location = { path: () => path, replaceState: (p: string) => replaced.push(p) } as unknown as Location;

    return { route, location, replaced };
  }

  afterEach(() => sessionStorage.removeItem(KEY));

  it('returns the token and takes it off the address bar', () => {
    const { route, location, replaced } = setup('abc', '/auth/reset-password?token=abc');

    expect(takeLinkToken(route, location, KEY)).toBe('abc');
    expect(replaced).toEqual(['/auth/reset-password']);
  });

  it('finds the token again after a reload, until it is forgotten', () => {
    const first = setup('abc', '/auth/invite?token=abc');
    takeLinkToken(first.route, first.location, KEY);

    const reloaded = setup(null, '/auth/invite');
    expect(takeLinkToken(reloaded.route, reloaded.location, KEY)).toBe('abc');
    expect(reloaded.replaced).toEqual([]);

    forgetLinkToken(KEY);
    expect(takeLinkToken(reloaded.route, reloaded.location, KEY)).toBeNull();
  });

  it('keeps nothing when the page gives no key', () => {
    const { route, location } = setup('abc', '/auth/confirmation?token=abc');

    expect(takeLinkToken(route, location)).toBe('abc');
    expect(sessionStorage.length).toBe(0);
  });
});
