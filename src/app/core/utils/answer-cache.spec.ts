import { AnswerCache, namesImpossibleSlug } from './answer-cache';

describe('AnswerCache', () => {
  it('does not let invented addresses push out what was found', () => {
    const cache = new AnswerCache<string>(3, 2);
    cache.set('article-1', 'a', 'found');
    cache.set('article-2', 'b', 'found');

    for (let i = 0; i < 50; i++) cache.set(`invented-${i}`, 'x', 'missing');

    expect(cache.get('article-1')).toBe('a');
    expect(cache.get('article-2')).toBe('b');
    expect(cache.get('invented-0')).toBeUndefined();
    expect(cache.get('invented-49')).toBe('x');
    expect(cache.size).toBe(4);
  });

  it('drops what was used longest ago, not what was stored first', () => {
    const cache = new AnswerCache<string>(2, 2);
    cache.set('old-but-read', 'a', 'found');
    cache.set('newer', 'b', 'found');

    cache.get('old-but-read');
    cache.set('newest', 'c', 'found');

    expect(cache.get('old-but-read')).toBe('a');
    expect(cache.get('newer')).toBeUndefined();
  });

  it('keeps one copy when an address changes shelf', () => {
    const cache = new AnswerCache<string>(2, 2);
    cache.set('post', 'published', 'found');
    cache.set('post', 'gone', 'missing');

    expect(cache.get('post')).toBe('gone');
    expect(cache.size).toBe(1);
  });
});

describe('namesImpossibleSlug', () => {
  const api = 'https://api.example/api/blog/';

  it('lets real slugs and lists through', () => {
    expect(namesImpossibleSlug(api + 'posts/varroa-treatment-2026', api)).toBe(false);
    expect(namesImpossibleSlug(api + 'posts?per_page=12', api)).toBe(false);
    expect(namesImpossibleSlug(api + 'posts?category=hive-records', api)).toBe(false);
    expect(namesImpossibleSlug(api + 'categories', api)).toBe(false);
    expect(namesImpossibleSlug(api + 'sitemap', api)).toBe(false);
    expect(namesImpossibleSlug('https://elsewhere.example/posts/..', api)).toBe(false);
  });

  it('refuses a slug no post can have', () => {
    expect(namesImpossibleSlug(api + 'posts/chunk-ABC123.js', api)).toBe(true);
    expect(namesImpossibleSlug(api + 'posts/%3Cscript%3E', api)).toBe(true);
    expect(namesImpossibleSlug(api + 'posts/Upper-Case', api)).toBe(true);
    expect(namesImpossibleSlug(api + 'posts/' + 'a'.repeat(201), api)).toBe(true);
    expect(namesImpossibleSlug(api + 'posts/%E0%A4%A', api)).toBe(true);
    expect(namesImpossibleSlug(api + 'posts?category=assets%2Flogo.png', api)).toBe(true);
  });
});
