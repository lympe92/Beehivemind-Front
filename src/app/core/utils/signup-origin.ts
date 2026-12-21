/**
 * How this visit began: the kind of link and the page it landed on, for the
 * account it may end in. Kept in memory only, so it is gone with the tab, and
 * handed over only when the visitor allows analytics. The address itself, with
 * whatever an ad put in it, never leaves here.
 */

export type SignupChannel = 'google_ad' | 'google_search' | 'direct' | 'other';

export interface SignupOrigin {
  signup_channel: SignupChannel;
  signup_page: string;
}

const AD_PARAMS = ['gclid', 'gbraid', 'wbraid'];

let landing: SignupOrigin | null = null;

/** Null when the visit began earlier, on a page this one cannot know: a reload. */
export function readOrigin(url: string, referrer: string): SignupOrigin | null {
  const { pathname, searchParams, host } = new URL(url);
  const from = hostOf(referrer);

  if (AD_PARAMS.some((param) => searchParams.has(param))) {
    return { signup_channel: 'google_ad', signup_page: pathname };
  }
  if (from === host) return null;

  const channel = !from ? 'direct' : /(^|\.)google\.[a-z.]+$/.test(from) ? 'google_search' : 'other';

  return { signup_channel: channel, signup_page: pathname };
}

/** Called once, before the router moves off the page the visitor landed on. */
export function captureOrigin(): void {
  landing = readOrigin(location.href, document.referrer);
}

/** What a sign-up sends along: nothing without consent. */
export function signupOrigin(allowed: boolean): Partial<SignupOrigin> {
  return allowed && landing ? landing : {};
}

function hostOf(url: string): string {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
}
