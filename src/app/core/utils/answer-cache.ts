/**
 * The server's memory of the blog API's answers (see server.ts).
 *
 * Two shelves, because the two kinds of answer have opposite owners. What was
 * found is the site's own content and worth keeping; what was not found is
 * whatever address a crawler or a stranger made up. Kept on one shelf, a run of
 * invented addresses pushed the real articles out, and the next reader of each
 * cost the API a request it then refused. Here an invented address can only
 * push out another invented address.
 *
 * Each shelf drops what was used longest ago: reading an entry moves it to the
 * fresh end, so the articles people actually open are the last to go.
 */
export class AnswerCache<T> {
  private readonly found = new Map<string, T>();
  private readonly missing = new Map<string, T>();

  constructor(
    private readonly maxFound: number,
    private readonly maxMissing: number,
  ) {}

  get(key: string): T | undefined {
    for (const shelf of [this.found, this.missing]) {
      const entry = shelf.get(key);
      if (entry !== undefined) {
        shelf.delete(key);
        shelf.set(key, entry);
        return entry;
      }
    }
    return undefined;
  }

  set(key: string, entry: T, kind: 'found' | 'missing'): void {
    const shelf = kind === 'found' ? this.found : this.missing;
    const other = kind === 'found' ? this.missing : this.found;
    const max = kind === 'found' ? this.maxFound : this.maxMissing;

    other.delete(key);
    shelf.delete(key);
    shelf.set(key, entry);

    while (shelf.size > max) {
      shelf.delete(shelf.keys().next().value as string);
    }
  }

  get size(): number {
    return this.found.size + this.missing.size;
  }
}

/** The only shape the API gives a post or category slug. Anything else cannot exist. */
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * True when a blog API address names a post or category whose slug no post or
 * category can have (`chunk-ABC.js`, `%3Cscript%3E`, 300 characters of noise):
 * the server answers those itself instead of asking the API.
 */
export function namesImpossibleSlug(url: string, blogApiPrefix: string): boolean {
  if (!url.startsWith(blogApiPrefix)) return false;

  const [path, query = ''] = url.slice(blogApiPrefix.length).split('#')[0].split('?');

  // posts/<slug>, and an archive asked for as posts?category=<slug>.
  const inPath = /^(?:posts|categories)\/([^/]+)(?:\/.*)?$/.exec(path)?.[1];
  const inQuery = new URLSearchParams(query).get('category');

  return [inPath, inQuery].some((raw) => raw !== undefined && raw !== null && !isSlug(raw));
}

function isSlug(raw: string): boolean {
  let slug = raw;
  try {
    slug = decodeURIComponent(raw);
  } catch {
    return false;
  }

  return slug.length <= 200 && SLUG.test(slug);
}
