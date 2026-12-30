import { SEOModel, SoftwareApplicationSchema } from '../models/seo.model';
import { APP_STORE_URL, PLAY_STORE_URL } from '../data/app-stores';
import { environment } from '../../../environments/environment';

const BASE = environment.appUrl;
const SITE = environment.appName;

/**
 * Titles lead with what people type, and end with the brand: nobody searches
 * for "BeehiveMind" yet (Search Console: one query, a misspelling), everybody
 * searches for "beekeeping app", "hive inspection app", "apiary management
 * software". Under 60 characters so nothing is cut in the result; descriptions
 * under 155 for the same reason, and each says what the page *does*, since the
 * snippet is the only copy a searcher reads before deciding.
 */

/**
 * The product as an entity, shared by `/` and `/pricing`. Answer engines read
 * this for "what is it, what does it run on, what does it cost" — none of which
 * a WebPage node carries.
 *
 * The prices mirror `PLAN_TIERS` (core/data/plans.ts), what /pricing puts on
 * screen; structured data must not disagree with the visible page. Likewise the operating
 * systems: only the ones with a live store listing are claimed.
 */
const SOFTWARE_APPLICATION: SoftwareApplicationSchema = {
  '@context': 'https://schema.org',
  '@type': 'SoftwareApplication',
  name: SITE,
  description:
    'Beehive management software for working beekeepers. Record inspections, harvest, feeding, treatments and costs by voice, offline, from the apiary.',
  url: `${BASE}/`,
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Android, iOS, Web',
  featureList: [
    'Voice-recorded hive inspections',
    'A diagnosis for every inspection, explained by the assistant Aristaeus',
    'Offline recording with later sync',
    'Apiary and beehive management',
    'Harvest and feeding records',
    'Treatment schedules and reminders',
    'Cost and income tracking',
  ],
  offers: [
    { '@type': 'Offer', name: 'Free',  price: '0', priceCurrency: 'USD', category: 'free',         url: `${BASE}/pricing` },
    { '@type': 'Offer', name: 'Pro',   price: '5', priceCurrency: 'USD', category: 'subscription', url: `${BASE}/pricing` },
    { '@type': 'Offer', name: 'Pro Unlimited', price: '10', priceCurrency: 'USD', category: 'subscription', url: `${BASE}/pricing` },
  ],
  // The two store listings, the same addresses the badges on the page open.
  installUrl: [PLAY_STORE_URL, APP_STORE_URL],
  downloadUrl: [PLAY_STORE_URL, APP_STORE_URL],
  publisher: { '@type': 'Organization', name: SITE, url: BASE },
};

export const SEO_CONFIG: Record<string, SEOModel> = {
  home: {
    meta_title: `Beekeeping App & Hive Management Software | ${SITE}`,
    meta_description: 'Record hive inspections by voice, offline, from the apiary. Track harvest, feeding, treatments and costs per hive. Free for one hive.',
    focus_keyword: 'beekeeping app, beekeeping software, hive management software, beehive inspection app, apiary management',
    canonical_url: `${BASE}/`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-home.jpg`,
    og_title: `Beekeeping App & Hive Management Software | ${SITE}`,
    og_description: 'Voice-recorded hive inspections, offline. Harvest, feeding, treatments and costs per hive.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Beekeeping App & Hive Management Software | ${SITE}`,
    twitter_description: 'Voice-recorded hive inspections, offline. Harvest, feeding, treatments and costs per hive.',
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: SITE,
        url: `${BASE}/`,
        description: 'Beekeeping app and hive management software for working beekeepers',
      },
      SOFTWARE_APPLICATION,
    ],
  },

  features: {
    meta_title: `Beekeeping Software Features | ${SITE}`,
    meta_description: 'Everything BeehiveMind records and shows: voice hive inspections, treatment schedules, harvest and feeding logs, costs, weather per apiary and QR labels.',
    focus_keyword: 'beekeeping software features, hive inspection tracking, treatment reminders, beekeeping records',
    canonical_url: `${BASE}/features`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-features.jpg`,
    og_title: `Beekeeping Software Features | ${SITE}`,
    og_description: 'Voice inspections, treatment schedules, harvest and feeding logs, costs, weather and QR labels.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Beekeeping Software Features | ${SITE}`,
    twitter_description: 'Voice inspections, treatment schedules, harvest and feeding logs, costs, weather and QR labels.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Beekeeping Software Features | ${SITE}`,
      url: `${BASE}/features`,
    },
  },

  blog: {
    meta_title: `Beekeeping Blog: Hive Records & Colony Health | ${SITE}`,
    meta_description: 'Practical beekeeping articles on hive inspections, varroa treatment timing, feeding, harvest records and the cost per hive — written from the apiary.',
    focus_keyword: 'beekeeping blog, hive inspection tips, varroa treatment, beekeeping records',
    canonical_url: `${BASE}/blog`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-blog.jpg`,
    og_title: `Beekeeping Blog: Hive Records & Colony Health | ${SITE}`,
    og_description: 'Practical articles on inspections, treatments, feeding, harvest records and the cost per hive.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Beekeeping Blog | ${SITE}`,
    twitter_description: 'Practical articles on inspections, treatments, feeding, harvest records and the cost per hive.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: `Beekeeping Blog | ${SITE}`,
      url: `${BASE}/blog`,
      description: 'Practical beekeeping articles on inspections, treatments, records and the cost per hive',
    },
  },

  app: {
    meta_title: `Voice Beekeeping App for Android | ${SITE}`,
    meta_description: 'Say what you see and the inspection writes itself. The BeehiveMind app records hive inspections and harvests by voice, works without signal and syncs later.',
    focus_keyword: 'beekeeping app, hive inspection app, voice beekeeping app, beehive app android',
    canonical_url: `${BASE}/app`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-app.jpg`,
    og_title: `Voice Beekeeping App for Android | ${SITE}`,
    og_description: 'Records hive inspections and harvests by voice, works without signal, syncs later.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Voice Beekeeping App for Android | ${SITE}`,
    twitter_description: 'Records hive inspections and harvests by voice, works without signal, syncs later.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Voice Beekeeping App for Android | ${SITE}`,
      url: `${BASE}/app`,
    },
  },

  apiariesAndBeehives: {
    meta_title: `Apiary Management & Beehive Tracking Software | ${SITE}`,
    meta_description: 'Organise apiaries on a map, create hives in bulk, keep a queen record per hive and print QR labels. Every colony tracked individually with BeehiveMind.',
    focus_keyword: 'apiary management software, beehive tracking app, apiary management app, queen record',
    canonical_url: `${BASE}/apiariesandbeehives`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-apiaries.jpg`,
    og_title: `Apiary Management & Beehive Tracking Software | ${SITE}`,
    og_description: 'Apiaries on a map, hives in bulk, a queen record per hive, QR labels.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Apiary Management & Beehive Tracking | ${SITE}`,
    twitter_description: 'Apiaries on a map, hives in bulk, a queen record per hive, QR labels.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Apiary Management & Beehive Tracking Software | ${SITE}`,
      url: `${BASE}/apiariesandbeehives`,
    },
  },

  financial: {
    meta_title: `Beekeeping Cost & Income Tracking | ${SITE}`,
    meta_description: 'Log expenses and sales by category, see monthly income against outgoings and your cost per hive. Beekeeping business finances in one place.',
    focus_keyword: 'beekeeping cost tracking, apiary financial management, beekeeping business software, cost per hive',
    canonical_url: `${BASE}/financial`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-financial.jpg`,
    og_title: `Beekeeping Cost & Income Tracking | ${SITE}`,
    og_description: 'Expenses and sales by category, monthly income against outgoings, cost per hive.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Beekeeping Cost & Income Tracking | ${SITE}`,
    twitter_description: 'Expenses and sales by category, monthly income against outgoings, cost per hive.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Beekeeping Cost & Income Tracking | ${SITE}`,
      url: `${BASE}/financial`,
    },
  },

  harvestAndFeeding: {
    meta_title: `Honey Harvest & Bee Feeding Records | ${SITE}`,
    meta_description: 'Record honey, pollen, propolis and royal jelly harvests per hive or per apiary, log sugar syrup and fondant feedings, and see which colonies produce.',
    focus_keyword: 'honey harvest records, bee feeding log, honey production tracking, beekeeping records app',
    canonical_url: `${BASE}/harvestandfeeding`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-harvest-feeding.jpg`,
    og_title: `Honey Harvest & Bee Feeding Records | ${SITE}`,
    og_description: 'Harvests per hive or apiary, feedings logged, and which colonies actually produce.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Honey Harvest & Bee Feeding Records | ${SITE}`,
    twitter_description: 'Harvests per hive or apiary, feedings logged, and which colonies actually produce.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Honey Harvest & Bee Feeding Records | ${SITE}`,
      url: `${BASE}/harvestandfeeding`,
    },
  },

  inspections: {
    meta_title: `Hive Inspection App & Records | ${SITE}`,
    meta_description: 'Population, brood, stores, queen and varroa recorded by voice in the field, one row per visit. Hive inspection records that show a weak colony weeks earlier.',
    focus_keyword: 'hive inspection app, beehive inspection records, hive inspection checklist, colony health monitoring',
    canonical_url: `${BASE}/inspections`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-inspections.jpg`,
    og_title: `Hive Inspection App & Records | ${SITE}`,
    og_description: 'Fourteen readings per visit, recorded by voice, shown as one row. Spot a weak colony weeks earlier.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Hive Inspection App & Records | ${SITE}`,
    twitter_description: 'Fourteen readings per visit, recorded by voice, shown as one row. Spot a weak colony weeks earlier.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Hive Inspection App & Records | ${SITE}`,
      url: `${BASE}/inspections`,
    },
  },

  help: {
    meta_title: `Help Center: Tutorials, Videos and Voice Commands | ${SITE}`,
    meta_description: 'How BeehiveMind works: a one-minute tour, seven short tutorials, every page of the app explained with a video, the ten voice phrases, and your account, team and plan.',
    focus_keyword: 'BeehiveMind help center, beekeeping app tutorials, beekeeping app voice commands',
    canonical_url: `${BASE}/help`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-help.jpg`,
    og_title: `Help Center: Tutorials, Videos and Voice Commands | ${SITE}`,
    og_description: 'A one-minute tour, seven tutorials, every page explained with a video, and the ten voice phrases.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Help | ${SITE}`,
    twitter_description: 'A one-minute tour, seven tutorials, every page explained with a video, and the ten voice phrases.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Help | ${SITE}`,
      url: `${BASE}/help`,
    },
  },

  aristaeus: {
    meta_title: `Aristaeus, the AI Beekeeping Assistant | ${SITE}`,
    meta_description: 'An AI beekeeping assistant with two modes: it explains the diagnosis of your own hive from its inspections, and teaches beekeeping to beginners.',
    focus_keyword: 'AI beekeeping assistant, beekeeping AI, learn beekeeping, beekeeping for beginners, hive diagnosis',
    canonical_url: `${BASE}/aristaeus`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-aristaeus.jpg`,
    og_title: `Aristaeus, the AI Beekeeping Assistant | ${SITE}`,
    og_description: 'Rules diagnose each hive. Aristaeus explains what to do first, from that hive\'s own inspections.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Aristaeus, the AI Beekeeping Assistant | ${SITE}`,
    twitter_description: 'Rules diagnose each hive. Aristaeus explains what to do first, from that hive\'s own inspections.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Aristaeus, the AI Beekeeping Assistant | ${SITE}`,
      url: `${BASE}/aristaeus`,
    },
  },

  pricing: {
    meta_title: `Beekeeping Software Pricing: Free, $5 and $10 Plans | ${SITE}`,
    meta_description: 'Free forever for one hive. Pro at $5 a month for up to 50 hives, Pro Unlimited at $10 for more. Every plan has every feature. No card to start.',
    focus_keyword: 'beekeeping software pricing, beekeeping app free, hive management software plans',
    canonical_url: `${BASE}/pricing`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-pricing.jpg`,
    og_title: `Beekeeping Software Pricing: Free, $5 and $10 Plans | ${SITE}`,
    og_description: 'Free for one hive. $5 a month up to 50 hives, $10 above. No card to start.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Plans | ${SITE}`,
    twitter_description: 'Free for one hive. $5 a month up to 50 hives, $10 above. No card to start.',
    schema: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `Plans | ${SITE}`,
        url: `${BASE}/pricing`,
      },
      SOFTWARE_APPLICATION,
    ],
  },

  about: {
    meta_title: `About BeehiveMind: Beekeeping Software Built in Greece`,
    meta_description: 'Who builds BeehiveMind, why it records by voice, and what we hold ourselves to: your records are yours, it works where the bees are, free stays free.',
    focus_keyword: 'about BeehiveMind, beekeeping software company, beekeeping software Greece',
    canonical_url: `${BASE}/about`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-about.jpg`,
    og_title: `About BeehiveMind: Beekeeping Software Built in Greece`,
    og_description: 'Who builds BeehiveMind and why it records by voice.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `About BeehiveMind: Beekeeping Software Built in Greece`,
    twitter_description: 'Who builds BeehiveMind and why it records by voice.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'AboutPage',
      name: `About | ${SITE}`,
      url: `${BASE}/about`,
    },
  },

  contact: {
    meta_title: `Contact | ${SITE}`,
    meta_description: 'Questions about the software, your account, or something you need it to do. Write to us at info@beehivemind.tech.',
    focus_keyword: 'contact BeehiveMind',
    canonical_url: `${BASE}/contact`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-contact.jpg`,
    og_title: `Contact | ${SITE}`,
    og_description: 'Write to us and we will come back to you.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Contact | ${SITE}`,
    twitter_description: 'Write to us and we will come back to you.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'ContactPage',
      name: `Contact | ${SITE}`,
      url: `${BASE}/contact`,
    },
  },

  terms: {
    meta_title: `Terms of Service | ${SITE}`,
    meta_description: 'The agreement between you and BeehiveMind: what we owe you, what you agree to, and what happens to your records.',
    focus_keyword: 'BeehiveMind terms of service',
    canonical_url: `${BASE}/terms`,
    // Indexable, like /privacy: the legal pages are part of what tells a
    // crawler (and a store reviewer) that a real company stands behind the
    // product, and tools/build-sitemap.mjs lists whatever is not noindex.
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-home.jpg`,
    og_title: `Terms of Service | ${SITE}`,
    og_description: 'The agreement between you and BeehiveMind.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Terms of Service | ${SITE}`,
    twitter_description: 'The agreement between you and BeehiveMind.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Terms of Service | ${SITE}`,
      url: `${BASE}/terms`,
    },
  },

  deleteAccount: {
    meta_title: `Delete Your Account | ${SITE}`,
    meta_description:
      'How to delete your BeehiveMind account and the data stored with it, from the app or by asking us.',
    focus_keyword: 'delete BeehiveMind account',
    canonical_url: `${BASE}/delete-account`,
    robots: 'noindex, follow',
    image_url: `${BASE}/assets/images/og-home.jpg`,
    og_title: `Delete Your Account | ${SITE}`,
    og_description: 'How to delete your BeehiveMind account and its data.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Delete Your Account | ${SITE}`,
    twitter_description: 'How to delete your BeehiveMind account and its data.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Delete Your Account | ${SITE}`,
      url: `${BASE}/delete-account`,
    },
  },
  privacy: {
    meta_title: `Privacy Policy | ${SITE}`,
    meta_description: 'Read the BeehiveMind privacy policy and learn how we protect your data.',
    focus_keyword: 'BeehiveMind privacy policy',
    canonical_url: `${BASE}/privacy`,
    robots: 'index, follow',
    image_url: `${BASE}/assets/images/og-home.jpg`,
    og_title: `Privacy Policy | ${SITE}`,
    og_description: 'Read the BeehiveMind privacy policy.',
    og_type: 'website',
    og_locale: 'en_US',
    og_site_name: SITE,
    twitter_card: 'summary_large_image',
    twitter_title: `Privacy Policy | ${SITE}`,
    twitter_description: 'Read the BeehiveMind privacy policy.',
    schema: {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: `Privacy Policy | ${SITE}`,
      url: `${BASE}/privacy`,
    },
  },
};
