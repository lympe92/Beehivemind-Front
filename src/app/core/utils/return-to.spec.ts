import { beforeEach, describe, expect, it } from 'vitest';
import { destinationAfterSignIn, isAppPath, rememberDestination, takeDestination } from './return-to';

describe('where a sign-in goes', () => {
  beforeEach(() => sessionStorage.clear());

  it('accepts a path of the signed-in app and nothing else', () => {
    expect(isAppPath('/user/treatments?add=type')).toBe(true);
    expect(isAppPath('/user/profile?show=data')).toBe(true);
    for (const url of ['/', '/help', '/admin/users', '/auth/login', 'https://evil.example/user/x', '//evil.example/user/x', '/user//evil.example', '/user/\\evil', '/user/a b', 'user/x', null, 7]) {
      expect(isAppPath(url), String(url)).toBe(false);
    }
  });

  it('remembers one place and hands it over once', () => {
    rememberDestination('/user/treatments?add=type');
    expect(takeDestination()).toBe('/user/treatments?add=type');
    expect(takeDestination()).toBeNull();
    expect(destinationAfterSignIn()).toBe('/user/dashboard');
  });

  it('does not remember a place outside the app', () => {
    rememberDestination('https://evil.example/');
    rememberDestination('/admin/users');
    expect(takeDestination()).toBeNull();
  });

  it('forgets a place wanted more than half an hour ago', () => {
    rememberDestination('/user/feeding', 1_000);
    expect(takeDestination(1_000 + 31 * 60 * 1000)).toBeNull();
    rememberDestination('/user/feeding', 1_000);
    expect(takeDestination(1_000 + 29 * 60 * 1000)).toBe('/user/feeding');
  });

  it('ignores what something else wrote under its key', () => {
    sessionStorage.setItem('bhm_return_to', JSON.stringify({ url: 'https://evil.example/', at: Date.now() }));
    expect(destinationAfterSignIn()).toBe('/user/dashboard');
    sessionStorage.setItem('bhm_return_to', 'not json');
    expect(destinationAfterSignIn()).toBe('/user/dashboard');
  });
});
