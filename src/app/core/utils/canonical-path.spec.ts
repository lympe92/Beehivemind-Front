import { canonicalPath } from './canonical-path';

describe('canonicalPath', () => {
  it('leaves a canonical path alone', () => {
    expect(canonicalPath('/')).toBe('/');
    expect(canonicalPath('/pricing')).toBe('/pricing');
    expect(canonicalPath('/blog/category/varroa')).toBe('/blog/category/varroa');
  });

  it('drops the trailing slash and index.html', () => {
    expect(canonicalPath('/pricing/')).toBe('/pricing');
    expect(canonicalPath('/blog///')).toBe('/blog');
    expect(canonicalPath('/index.html')).toBe('/');
  });

  it('never returns a path a browser reads as another site', () => {
    for (const path of ['//evil.example/', '//evil.example', '///evil.example/x/', '/\evil.example/', '\\evil.example', '/\/evil.example']) {
      const out = canonicalPath(path);
      expect(out.startsWith('/')).toBe(true);
      expect(/^\/[\/]/.test(out)).toBe(false);
    }
    expect(canonicalPath('//evil.example/')).toBe('/evil.example');
  });

  it('collapses doubled slashes inside a path too', () => {
    expect(canonicalPath('/blog//some-post')).toBe('/blog/some-post');
  });
});
