import { environment } from '../../../environments/environment';
import { BreadcrumbListSchema, SchemaModel, SEOModel, VideoObjectSchema } from '../models/seo.model';
import { faqPageSchema } from '../utils/faq-schema';
import { HelpArticle, helpSection } from './help-center';
import { HelpVideo } from './help-video';

const BASE = environment.appUrl;
const SITE = environment.appName;

/** The day the spoken recordings went up. A search engine asks for one with every video. */
const VIDEOS_UPLOADED = '2026-12-25T00:00:00+00:00';

export function videoSchema(video: HelpVideo, description: string): VideoObjectSchema {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description,
    thumbnailUrl: `${BASE}${video.poster ?? ''}`,
    contentUrl: `${BASE}${video.src}`,
    ...(video.youtube ? { embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtube}` } : {}),
    uploadDate: VIDEOS_UPLOADED,
    ...(video.seconds ? { duration: `PT${video.seconds}S` } : {}),
  };
}

/** An article's tags and structured data: the page, its trail, its video and its questions. */
export function helpArticleSeo(article: HelpArticle): SEOModel {
  const path = `/help/${article.slug}`;
  const title = `${article.title}: Help center | ${SITE}`;

  const trail: BreadcrumbListSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Help center', item: `${BASE}/help` },
      { '@type': 'ListItem', position: 2, name: helpSection(article.section).title, item: `${BASE}/help#${article.section}` },
      { '@type': 'ListItem', position: 3, name: article.title, item: `${BASE}${path}` },
    ],
  };

  const schema: SchemaModel[] = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: title, url: `${BASE}${path}`, description: article.lead },
    trail,
  ];
  if (article.video) schema.push(videoSchema(article.video, article.lead));
  if (article.faq) schema.push(faqPageSchema(title, path, article.lead, article.faq));

  return {
    meta_title: title,
    meta_description: article.lead,
    focus_keyword: '',
    canonical_url: `${BASE}${path}`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-help.jpg`,
    og_title: title,
    og_description: article.lead,
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: title,
    twitter_description: article.lead,
    schema,
  };
}
