import { describe, expect, it } from 'vitest';
import { TUTORIALS } from '../onboarding/tutorials';
import { HELP_ARTICLES, HELP_SECTIONS, HELP_TOUR, helpArticle, HelpBlock, neighbours, PAGE_LINKS, searchHelp, sectionArticles, tutorialSlug } from './help-center';
import { helpArticleSeo } from './help-seo';
import { HELP_VIDEO_SECONDS, videoLength, YOUTUBE_EXTRA_SECONDS } from './help-video';
import { PAGE_HELP, PageHelpId, pageHelpSlug } from './page-help';

const slugsIn = (block: HelpBlock): string[] =>
  block.kind === 'article' ? [block.slug] : block.kind === 'related' ? block.slugs : [];

describe('the help center', () => {
  it('has one article per tutorial and one per page, under a slug of its own', () => {
    const slugs = HELP_ARTICLES.map(a => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);

    expect(sectionArticles('getting-started').map(a => a.slug)).toEqual(TUTORIALS.map(t => tutorialSlug(t.id)));
    expect(sectionArticles('pages').map(a => a.slug)).toEqual((Object.keys(PAGE_HELP) as PageHelpId[]).map(pageHelpSlug));
    expect(pageHelpSlug('todoList')).toBe('todo-list');
  });

  it('leaves no section empty and no article without words', () => {
    for (const section of HELP_SECTIONS) expect(sectionArticles(section.id).length, section.id).toBeGreaterThan(0);
    for (const article of HELP_ARTICLES) {
      expect(article.title.trim(), article.slug).not.toBe('');
      expect(article.lead.trim(), article.slug).not.toBe('');
      expect(article.summary.trim(), article.slug).not.toBe('');
      expect(article.blocks.length, article.slug).toBeGreaterThan(0);
      expect(JSON.stringify(article), article.slug).not.toContain('To be written');
    }
  });

  it('writes a tutorial from the guide and a page from its drawer', () => {
    const treatments = helpArticle('tutorial-treatments')!;
    const tutorial = TUTORIALS.find(t => t.id === 'treatments')!;
    expect(treatments.lead).toBe(tutorial.afterwards);
    const steps = treatments.blocks.find(b => b.kind === 'steps');
    expect(steps?.kind === 'steps' && steps.steps.map(s => s.link?.label)).toEqual(tutorial.steps.map(s => s.button));
    expect(treatments.blocks.flatMap(slugsIn)).toEqual(expect.arrayContaining(['treatments', 'treatment-sessions']));

    // The assistant's optional row is not a step of the article.
    const around = helpArticle('tutorial-around')!.blocks.find(b => b.kind === 'steps');
    expect(around?.kind === 'steps' && around.steps.some(s => s.title === 'Ask Aristaeus')).toBe(false);

    const inspections = helpArticle('inspections')!;
    expect(inspections.lead).toBe(PAGE_HELP.inspections.about);
    const terms = inspections.blocks.find(b => b.kind === 'terms');
    expect(terms?.kind === 'terms' && terms.terms).toEqual(PAGE_HELP.inspections.actions);
    expect(inspections.blocks.flatMap(slugsIn)).toContain('tutorial-inspection');
  });

  it('points every link between articles at an article, and every page at its place in the app', () => {
    for (const article of HELP_ARTICLES) {
      for (const slug of article.blocks.flatMap(slugsIn)) expect(helpArticle(slug), `${article.slug} → ${slug}`).not.toBeNull();
    }
    expect(Object.keys(PAGE_LINKS).sort()).toEqual(Object.keys(PAGE_HELP).sort());
    for (const link of Object.values(PAGE_LINKS)) expect(link.path).toMatch(/^\/user\//);
  });

  it('knows how long every video runs', () => {
    for (const video of [HELP_TOUR.video, ...HELP_ARTICLES.flatMap(a => (a.video ? [a.video] : []))]) {
      expect(HELP_VIDEO_SECONDS[video.id], video.id).toBeGreaterThan(0);
      // A video that plays from YouTube runs longer there: the title card and the closing.
      expect(video.seconds, video.id).toBe(HELP_VIDEO_SECONDS[video.id] + (video.youtube ? YOUTUBE_EXTRA_SECONDS : 0));
    }
    expect(videoLength(47)).toBe('0:47');
    expect(videoLength(68)).toBe('1:08');
    expect(videoLength(undefined)).toBe('');
  });

  it('walks a section from its first article to its last', () => {
    const list = sectionArticles('getting-started');
    expect(neighbours(list[0]).previous).toBeNull();
    expect(neighbours(list[0]).next).toBe(list[1]);
    expect(neighbours(list[list.length - 1]).next).toBeNull();
  });

  it('finds a word in titles first, then in the text, and marks it', () => {
    const hits = searchHelp('  Export ');
    expect(hits[0].article.slug).toBe('export');
    expect(hits[0].title).toEqual({ before: '', match: 'Export', after: ' your data' });
    expect(hits.map(h => h.article.slug)).toEqual(expect.arrayContaining(['inspections', 'feeding', 'harvest']));
    for (const hit of hits) expect(`${hit.title.match}${hit.line.match}`.toLowerCase()).toContain('export');

    expect(searchHelp('e')).toEqual([]);
    expect(searchHelp('zzzz')).toEqual([]);
  });

  it('describes an article to a search engine: the page, its trail, its video, its questions', () => {
    const seo = helpArticleSeo(helpArticle('inspections')!);
    expect(seo.canonical_url).toMatch(/\/help\/inspections$/);
    const types = (Array.isArray(seo.schema) ? seo.schema : [seo.schema]).map(node => node['@type']);
    expect(types).toEqual(['WebPage', 'BreadcrumbList', 'VideoObject']);

    const faq = helpArticleSeo(helpArticle('voice-troubleshooting')!);
    expect((faq.schema as { '@type': string }[]).map(node => node['@type'])).toContain('FAQPage');
  });
});
