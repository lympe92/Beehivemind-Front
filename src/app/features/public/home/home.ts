import { ARISTAEUS_EXAMPLE } from '../../../core/data/aristaeus';
import { Component, OnInit, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BillingService } from '../../../core/services/billing.service';
import { FREE_FOR_ALL_NOTE, LAUNCH_OFFER_BOX, PLAN_TIERS, planTiers } from '../../../core/data/plans';
import { LaunchOfferService } from '../../../core/services/launch-offer.service';
import { HeroLeftContentComponent } from '../../../shared/components/hero-sections/hero-left-content/hero-left-content';
import { RibbonComponent } from '../../../shared/components/info-sections/ribbon/ribbon';
import { SplitContentComponent } from '../../../shared/components/info-sections/split-content/split-content';
import { SplitAccordionComponent } from '../../../shared/components/cta-sections/split-accordion/split-accordion';
import { FeaturesRowComponent } from '../../../shared/components/cta-sections/features-row/features-row';
import { SplitListComponent } from '../../../shared/components/cta-sections/split-list/split-list';
import { PricingTiersComponent } from '../../../shared/components/cta-sections/pricing-tiers/pricing-tiers';
import { ApplicationDownloadComponent } from '../../../shared/components/cta-sections/application-download/application-download';
import { InfoColumnsComponent } from '../../../shared/components/info-sections/info-columns/info-columns';
import { CtaBannerComponent } from '../../../shared/components/cta-sections/cta-banner/cta-banner';
import {
  ApplicationDownloadConfig,
  CtaBannerConfig,
  FeaturesRowConfig,
  HeroConfig,
  InfoColumnsConfig,
  PricingConfig,
  RibbonConfig,
  SplitAccordionConfig,
  SplitContentConfig,
  SplitListConfig,
} from '../public-page.model';
import { storeBadges } from '../../../shared/components/cta-sections/application-download/store-badges';

interface HomePageConfig {
  hero: HeroConfig;
  aristaeus: SplitContentConfig;
  ribbon1: RibbonConfig;
  productShot: SplitContentConfig;
  splitAccordion: SplitAccordionConfig;
  featuresRow: FeaturesRowConfig;
  ribbon2: RibbonConfig;
  splitList: SplitListConfig;
  pricing: PricingConfig;
  applicationDownload: ApplicationDownloadConfig;
  infoColumns: InfoColumnsConfig;
  ctaBanner: CtaBannerConfig;
}

/**
 * The page is a config object and a wiring template. Adding a section means
 * adding a key here and one element in the template; it means writing no CSS.
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [
    HeroLeftContentComponent,
    RibbonComponent,
    SplitContentComponent,
    SplitAccordionComponent,
    FeaturesRowComponent,
    SplitListComponent,
    PricingTiersComponent,
    ApplicationDownloadComponent,
    InfoColumnsComponent,
    CtaBannerComponent,
  ],
  templateUrl: './home.html',
})
export class HomeComponent implements OnInit {
  private billing = inject(BillingService);
  private platformId = inject(PLATFORM_ID);

  /** The plans band's note: the free-for-all line while it holds, read in the browser. */
  readonly pricingNote = signal('Start free with one hive. Every plan has every feature, records by voice, works offline and exports your data.');

  /** The tiers and the box above them follow the launch offer (core/data/plans.ts). */
  private launchOffer = inject(LaunchOfferService);
  readonly tiers = computed(() => planTiers(this.launchOffer.open()));
  readonly offerBox = computed(() => (this.launchOffer.open() ? LAUNCH_OFFER_BOX : null));

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    this.launchOffer.check();
    this.billing.plans().subscribe(plans => {
      if (plans.freeForAll) this.pricingNote.set(FREE_FOR_ALL_NOTE);
    });
  }

  readonly page: HomePageConfig = {
    hero: {
      title: 'Beekeeping software that records by voice',
      subtitle: 'Increase your business productivity with our beehive management software.',
      image: { src: '/assets/img/bee4.webp', alt: 'Ink illustration of honeybees and linden blossom', width: 512, height: 358, priority: true },
      // Was /auth/login: a visitor who has never heard of the product landed
      // on a sign-in form, while the same label in the closing banner went to
      // /auth/register.
      primaryCta: { label: 'Get Started', routerLink: '/auth/register', variant: 'primary' },
      secondaryCta: { label: 'Need a consultation? »', routerLink: '/contact', variant: 'outline' },
      proof: ['Records with no signal', 'Hands stay in the hive', 'Android and iOS', 'An assistant that explains each hive'],
    },
    // Right under the hero (owner's choice of a full band, 2026-12-30): the
    // assistant is the main feature beside the phone app, and a real answer
    // shows what it does faster than a description.
    aristaeus: {
      title: 'Meet Aristaeus, the assistant that knows your hives',
      description: "Every inspection is read by rules the moment it is saved. Aristaeus explains the result in plain words, with that hive's own readings in front of him, and answers what a beekeeper would ask next.",
      chat: ARISTAEUS_EXAMPLE,
      steps: [
        { title: 'It starts from your hive', body: "Open a hive's diagnosis and ask. Its inspections, its treatments, the weather where it stands: he has read them before you type." },
        { title: 'He explains, the rules decide', body: 'The diagnosis comes from fixed rules, the same for everyone. Aristaeus tells you why, and what to do first. He never invents a reading.' },
        { title: 'A teacher for new beekeepers', body: 'His second mode needs no hive: open him from the menu and ask anything, from your first inspection to swarming and varroa. Answered for your country and the time of year.' },
      ],
      cta: { label: 'Meet Aristaeus »', routerLink: '/aristaeus', variant: 'outline' },
    },
    ribbon1: {
      mode: 'dark',
      quote: 'This App made my Business easier and funnier. Easy to use, does what it says.',
      // TODO(content): a real name and apiary. An anonymous store review is
      // the weakest form of proof there is.
      author: 'Google Play review',
    },
    // The product, shown: the inspection table as it is today (taken by
    // audit/app-page-shots.mjs), first after the hero because nothing else on
    // the page pictured the software.
    productShot: {
      title: 'Everything you recorded, in one row',
      description:
        'Fourteen readings make up an inspection. They land in a single line you can scan, compare against last month, or correct in a few seconds.',
      steps: [
        { title: 'One row per visit', body: "Every reading across, dates down the side. A hive's whole season reads top to bottom." },
        { title: 'Fix a figure in seconds', body: 'Press Edit on the row, change the number and save. The rest of the visit stays as you recorded it.' },
        { title: 'Nothing to transcribe', body: "What you said in the field is already here. The evening's paperwork is reading it, not typing it up." },
      ],
      // Not `priority`: the band sits below the first screen on every width,
      // and an eager image competed with the hero image for bandwidth. The
      // file is twice the size it is drawn at, so it stays sharp.
      image: {
        src: '/assets/img/app/home-inspections.webp',
        alt: 'The BeehiveMind hive inspection table: one row per visit, each with its status and its readings',
        width: 896,
        height: 446,
      },
    },
    // The home page is the strongest page on the site, so its links are where
    // the product pages get their weight from: each one goes to the page that
    // covers what the row talks about, named with the words that page is found
    // by, rather than "Explore the features we offer" twice over.
    splitAccordion: {
      title: 'Turn inspections into knowledge',
      image: { src: '/assets/img/bee1.webp', alt: 'Ink illustration of a honeybee, wings spread', width: 417, height: 221 },
      items: [
        {
          title: 'Know your bees right now',
          body: "Do you know your bees? Use our advanced tools to understand your beehives' growth, decrease bee colonies mortality rate and promote the genetic improvement of your bee stocks.",
          linkHref: '/inspections',
          linkLabel: 'Hive inspection records »',
        },
        {
          title: 'Unified beekeeping management',
          body: 'Inspections and harvests recorded by voice, feedings and treatments logged beside them: one beehive management system for the whole season of every colony.',
          linkHref: '/harvestandfeeding',
          linkLabel: 'Harvest and feeding records »',
        },
        {
          title: 'Efficient financial management',
          body: 'BeehiveMind makes the financial management of your beekeeping business efficient. Manage your business costs more efficiently through our financial management system and grow up while reducing your overall workload.',
          linkHref: '/financial',
          linkLabel: 'Beekeeping cost and income tracking »',
        },
      ],
    },
    featuresRow: {
      items: [
        {
          title: 'Optimize your account',
          description: 'Create your account, add your apiaries, create as many beehives as you want and name groups according to your needs. Now your account is ready to use.',
          linkHref: '/apiariesandbeehives',
          linkLabel: 'Apiary and beehive management »',
        },
        {
          title: 'Inspect your colonies',
          description: 'Just open our beekeeping App and work using voice commands during inspection. Once the inspection is over, all data you entered will be available to evaluate them.',
          linkHref: '/help',
          linkLabel: 'The voice commands »',
        },
        {
          title: 'Analyze inspection data',
          description: 'Analyze apiary management data to determinate what needs to be better in order to increase the growth rate of your colonies, productivity and healthiness.',
          linkHref: '/blog/hive-inspection-checklist',
          linkLabel: 'Hive inspection checklist »',
        },
        {
          title: 'Diagnose growth issues',
          description: 'With our beekeeping software you can analyze apiary management data which will help you to understand better the bees, conduct tests and draw useful conclusions.',
          linkHref: '/blog/reading-closed-brood',
          linkLabel: 'What closed brood tells you »',
        },
      ],
      cta: { label: 'All beekeeping software features', routerLink: '/features' },
    },
    ribbon2: {
      mode: 'dark',
      quote: 'Being productive is all about using the right tool!',
      // TODO(content): the line had no attribution, so it read as our own
      // slogan in quotation marks. Confirm or replace.
      author: 'BeehiveMind',
    },
    splitList: {
      title: "See all info about hives' growth with BeehiveMind app",
      items: [
        { title: 'Stay Hands-On', description: 'By using our beekeeping App you remain engaged and focused on high-value work by removing distractions.' },
        { title: 'Work Smarter', description: 'Record all inspections, track down the weaknesses of your beehives and limit them.' },
        { title: 'Simple Interface', description: 'With simple design and user interface our easy to use App allows you to become more effective.' },
      ],
      image: { src: '/assets/img/comb.webp', alt: 'Ink illustration of honeycomb dripping with honey', width: 548, height: 542 },
      cta: { label: 'How the voice beekeeping app works »', routerLink: '/app' },
    },
    // The same tiers as /pricing (core/data/plans.ts); the note is
    // `pricingNote`, which says so while everything is free for everyone.
    pricing: {
      title: 'Plans',
      noteLink: { label: 'Compare the plans in full »', routerLink: '/pricing' },
      tiers: PLAN_TIERS,
    },
    applicationDownload: {
      title: 'The app is where the recording happens',
      subtitle: 'Free on both stores, and it works without signal.',
      logo: { src: '/assets/img/logo1.webp', alt: 'BeehiveMind logo', width: 105, height: 105 },
      storeLinks: storeBadges('home'),
    },
    infoColumns: {
      mode: 'light',
      title: 'Built for the apiary',
      items: [
        { title: '10+', description: 'Customers' },
        { title: 'Free', description: 'For your first hive' },
        { title: 'By voice', description: 'Inspections recorded hands-free' },
      ],
    },
    ctaBanner: {
      title: 'What are you waiting for?',
      description: "That's right, what are you waiting for? The only thing left to do is to register and download BeehiveMind App today!",
      cta: { label: 'Get Started', routerLink: '/auth/register', variant: 'outline' },
      secondary: { label: 'Beekeeping guides on the blog »', routerLink: '/blog' },
    },
  };
}
