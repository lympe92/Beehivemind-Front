/**
 * Where a signed-out visitor was going when the sign-in page stopped them: a
 * link from the help center into the app, a bookmark, an expired session.
 * `authGuard` writes it, and the screens a sign-in ends on (the form, the
 * two-step code) read it once and go there instead of the dashboard.
 *
 * Kept in sessionStorage, so it survives the Google button's round trip and is
 * gone with the tab, and never in the address: a `?next=` anyone can write is
 * how a sign-in page gets used to send people somewhere else. Only a path
 * inside the signed-in app is accepted, on the way in and on the way out.
 */
const KEY = 'bhm_return_to';

/** A place wanted half an hour ago is no longer where this sign-in is going. */
const MAX_AGE_MS = 30 * 60 * 1000;

export const HOME_AFTER_SIGN_IN = '/user/dashboard';

/** A path of the signed-in app and nothing else: no host, no scheme, no backslash. */
export function isAppPath(url: unknown): url is string {
  return typeof url === 'string' && /^\/user\/[^\s\\]*$/.test(url) && !url.includes('//');
}

export function rememberDestination(url: string, now: number = Date.now()): void {
  if (!isAppPath(url)) return;
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ url, at: now }));
  } catch {
    // No storage (private mode, the server): the dashboard it is.
  }
}

/** The remembered place, once: reading it forgets it. */
export function takeDestination(now: number = Date.now()): string | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    if (!raw) return null;
    const stored = JSON.parse(raw) as { url?: unknown; at?: unknown };
    if (typeof stored.at !== 'number' || now - stored.at > MAX_AGE_MS || now < stored.at) return null;
    return isAppPath(stored.url) ? stored.url : null;
  } catch {
    return null;
  }
}

/** Where a finished sign-in goes. */
export function destinationAfterSignIn(): string {
  return takeDestination() ?? HOME_AFTER_SIGN_IN;
}
