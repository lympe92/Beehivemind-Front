/**
 * The one path a page answers at, for the server's canonical redirect:
 * `/index.html` is `/`, a trailing slash goes, and so does every doubled slash.
 *
 * The doubled slash is not tidiness. A path that starts with `//` is, to a
 * browser, another site (`//evil.example` is `https://evil.example`), so a
 * redirect that kept it sent visitors of `beehivemind.tech//evil.example/`
 * there. A backslash counts as a slash to browsers, so it is treated as one.
 */
export function canonicalPath(path: string): string {
  let out = path.replace(/[\/]+/g, '/');

  if (!out.startsWith('/')) out = '/' + out;
  if (out === '/index.html') return '/';
  if (out.length > 1 && out.endsWith('/')) out = out.slice(0, -1);

  return out;
}
