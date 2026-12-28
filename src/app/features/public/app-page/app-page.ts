import { Component, inject } from '@angular/core';
import { HeroAppComponent } from '../../../shared/components/hero-sections/hero-app/hero-app';
import { StepsRowComponent, StepItem } from '../../../shared/components/info-sections/steps-row/steps-row';
import { SplitContentComponent } from '../../../shared/components/info-sections/split-content/split-content';
import { FeaturePairComponent, FeaturePairItem } from '../../../shared/components/info-sections/feature-pair/feature-pair';
import { ScreensGridComponent, ScreenItem } from '../../../shared/components/info-sections/screens-grid/screens-grid';
import { SplitAccordionComponent } from '../../../shared/components/cta-sections/split-accordion/split-accordion';
import { CtaBannerComponent } from '../../../shared/components/cta-sections/cta-banner/cta-banner';
import { CtaBannerConfig, SplitAccordionConfig, SplitContentConfig } from '../public-page.model';
import { ImageConfig } from '../../../shared/components/ui/image/image.model';
import { CtaLink } from '../../../shared/components/ui/link-button/link-button.model';
import { StoreLink } from '../../../shared/components/cta-sections/application-download/application-download.model';
import { SeoService } from '../../../core/services/seo.service';
import { SEO_CONFIG } from '../../../core/services/seo.config';
import { faqPageSchema, fromAccordion, withFaq } from '../../../core/utils/faq-schema';
import { storeBadges } from '../../../shared/components/cta-sections/application-download/store-badges';

interface AppPageConfig {
  hero: { title: string; subtitle: string; storeLinks: StoreLink[]; cta: CtaLink; proof: string[]; said: string; screen: ImageConfig; art: ImageConfig };
  steps: { title: string; steps: StepItem[] };
  readings: SplitContentConfig;
  field: FeaturePairItem[];
  website: { title: string; lead: string; items: ScreenItem[]; also: string[] };
  questions: SplitAccordionConfig;
  ctaBanner: CtaBannerConfig;
}

/** A screen of the phone app (the Play listing's own screenshots, src/assets/img/app). */
const phone = (name: string, alt: string, width = 600, height = 1067): ImageConfig => ({ src: `/assets/img/app/phone-${name}.webp`, alt, width, height });
/** A screen of the website, taken by `audit/app-page-shots.mjs`. */
const web = (name: string, alt: string): ImageConfig => ({ src: `/assets/img/app/web-${name}.webp`, alt, width: 1440, height: 810 });

/**
 * The page about the phone app (brief APP-PAGE-REDESIGN-2026-12-27): what it
 * does at the hive, then what the website does with it at home. The store
 * badges are the first and the last action. There is no price band: the price
 * is in the hero's proof line, the closing band and the offer line on top.
 *
 * Applies its own SEO rather than the route's `seoKey`, like `/pricing` and
 * `/help`: the FAQPage node is built from `questions`, the band the page shows.
 */
@Component({
  selector: 'app-app-page',
  standalone: true,
  imports: [
    HeroAppComponent,
    StepsRowComponent,
    SplitContentComponent,
    FeaturePairComponent,
    ScreensGridComponent,
    SplitAccordionComponent,
    CtaBannerComponent,
  ],
  templateUrl: './app-page.html',
})
export class AppPageComponent {
  private seoService = inject(SeoService);

  readonly page: AppPageConfig = {
    hero: {
      title: 'Say what you see. The inspection writes itself.',
      subtitle: 'A beekeeping app you talk to. Speak through the hives with your hands on the frames, and it records every reading, with or without signal.',
      storeLinks: storeBadges('app_page'),
      cta: { label: 'Create a free account', routerLink: '/auth/register', variant: 'outline' },
      proof: ['Free for one hive', 'No card needed', 'Works without signal'],
      said: '“Beehive number twelve… population eight… six frames honey… queen seen.”',
      screen: { ...phone('record', 'The Record screen of the app: Beehive 1 is being recorded and Population reads 10'), priority: true },
      art: { src: '/assets/img/bee1.webp', alt: 'Ink illustration of a honeybee, wings spread', width: 417, height: 221 },
    },
    steps: {
      title: 'Three moves, and the notebook stays in the truck',
      steps: [
        { title: 'Tap once at the apiary', description: 'One tap starts the round. The phone goes back in your pocket and your hands stay on the frames.' },
        { title: 'Say the hive, then what you see', description: 'Each phrase is answered with a short beep, so you know it was heard without looking at the screen.' },
        { title: 'Find it on your account', description: 'The round uploads by itself the next time the phone has signal. Open the website and every hive has its inspection.' },
      ],
    },
    // The readings are the ones the app lists on its Voice Commands screen.
    readings: {
      title: 'Every reading of an inspection, in plain words',
      description: 'You speak in the phrases a beekeeper already uses. The list is in the app, one tap away, with an example of each.',
      image: phone('commands', 'The Voice Commands screen: the phrases for frames, pollen, nectar, eggs, closed brood, queen and diseases'),
      points: ['Population', 'Frames', 'Honey', 'Pollen', 'Nectar', 'Eggs', 'Closed brood', 'Queen seen', 'Queen cells', 'Varroa', 'Foulbrood', 'Nosema'],
      note: 'Harvests are recorded the same way.',
    },
    field: [
      {
        title: 'Built for the apiary with no bars',
        description: 'Speech is recognised on the phone itself. A round is kept there and sent when a connection returns. Nothing you say is uploaded.',
        screen: phone('sync', 'The Pending Sync screen: everything is synced', 400, 711),
      },
      {
        title: 'It learns how you say it',
        description: 'An accent, a veil, wind. Voice Training lets you teach the app the words it misheard, so it gets better beekeeper by beekeeper.',
        screen: phone('training', 'The Voice Training screen: a list of words, two of them already trained', 400, 711),
      },
    ],
    website: {
      title: 'Back home, the website does the rest',
      lead: 'The same account opens in any browser. The phone collects; the website reads, reminds and adds up.',
      items: [
        {
          title: 'It tells you which hives need you',
          description: 'Every inspection is read by rules the moment it is saved. A hive that is starving, queenless or sick is marked, with the first thing to do.',
          image: web('dashboard', 'The dashboard, with two hives marked as needing attention'),
        },
        {
          title: 'Every visit to every hive',
          description: 'What you said at the hive, as a table you can filter, correct and export. Charts show how each reading moves through the season.',
          image: web('inspections', 'The inspections table, one row per hive and visit'),
        },
        {
          title: 'Treatments as a course',
          description: 'Write a treatment once, apply it to a set of hives, and get a reminder on the day each dose is due.',
          image: web('treatments', 'Treatment sessions with their doses, done and planned'),
        },
        {
          title: 'What the bees cost and bring in',
          description: 'Costs and income by category and month, so you know what a jar of your honey really costs.',
          image: web('financial', 'Costs and income, with a chart per month'),
        },
      ],
      also: ['Local weather for each apiary', 'Apiaries on a map', 'A QR label for every hive', 'Feeding and harvest records', 'Team members on one account', 'Your data exportable at any time'],
    },
    // Every answer is the help page's own account of how recording works
    // (offline recognition, the beep, the hive command, corrections on the
    // website). No store or platform question until the listings exist.
    questions: {
      title: 'Common questions',
      image: { src: '/assets/img/bee1.webp', alt: 'Ink illustration of a honeybee, wings spread', width: 417, height: 221 },
      items: [
        {
          title: 'Does the app work without signal?',
          body: 'Yes. Speech recognition runs on the phone, so recording needs no connection. Inspections upload by themselves the next time the phone is online, and nothing is lost while you are out of range.',
        },
        {
          title: 'What does the app understand?',
          body: 'Ten phrases, such as "beehive number one", "six frames honey" or "queen cells". Each one is confirmed with a short beep, so you know it was heard without looking at the screen.',
          linkHref: '/help',
          linkLabel: 'All ten phrases »',
        },
        {
          title: 'What if it hears the wrong hive number?',
          body: 'Say the right number and carry on. Everything after a hive command belongs to that hive, so the earlier readings stay where they were, and a finished inspection can be corrected on the website.',
        },
        {
          title: 'Do I have to use my voice?',
          body: 'No. Inspections, harvests and feedings can all be entered from forms on the website. The app is for the part of the job where your hands are full.',
        },
      ],
    },
    ctaBanner: {
      title: 'Take it to the next inspection',
      description: 'Install the app, create an account, and record your first hive by voice. It is free for one hive.',
      storeLinks: storeBadges('app_page'),
      cta: { label: 'Create a free account', routerLink: '/auth/register', variant: 'outline' },
      secondary: { label: 'From the blog: about the app »', routerLink: '/blog/category/the-app' },
    },
  };

  constructor() {
    // In the constructor, not ngOnInit, so the tags are part of the prerender.
    const seo = SEO_CONFIG['app'];
    const faq = faqPageSchema(seo.meta_title, '/app', seo.meta_description, this.page.questions.items.map(fromAccordion));
    this.seoService.applySEO(withFaq(seo, faq));
  }
}
