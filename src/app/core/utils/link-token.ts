import { Location } from '@angular/common';
import { ActivatedRoute } from '@angular/router';

/**
 * The links sent by email (password reset, invitation, email confirmation)
 * carry a one-time token in the query string. It is a credential: it must not
 * stay in the address bar and the history, nor travel to analytics inside the
 * page's URL.
 */

/** A URL as analytics may see it: the same, without the `token` parameter. */
export function withoutToken(url: string): string {
  if (!url || !/[?&]token=/.test(url)) return url;

  try {
    const parsed = new URL(url, 'http://relative.invalid');
    parsed.searchParams.delete('token');
    const rest = parsed.pathname + parsed.search + parsed.hash;

    return /^[a-z][a-z0-9+.-]*:/i.test(url) ? parsed.origin + rest : rest;
  } catch {
    return url.split('?')[0];
  }
}

/**
 * Reads the link's token and takes it off the address bar (no navigation: the
 * page does not render again and no second page view is counted).
 *
 * With a `storageKey` the token is also kept for this tab, so reloading the
 * page still finds it; a page that spends the token at once passes none.
 */
export function takeLinkToken(route: ActivatedRoute, location: Location, storageKey?: string): string | null {
  const fromUrl = route.snapshot.queryParamMap.get('token');

  if (typeof window === 'undefined') return fromUrl;

  const store = storageKey ? tabStorage() : null;

  if (!fromUrl) return store?.getItem(storageKey!) ?? null;

  store?.setItem(storageKey!, fromUrl);
  location.replaceState(withoutToken(location.path(true)));

  return fromUrl;
}

/** Forgets a kept token once it has been used. */
export function forgetLinkToken(storageKey: string): void {
  tabStorage()?.removeItem(storageKey);
}

function tabStorage(): Storage | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage;
  } catch {
    return null; // storage blocked by the browser
  }
}
