import { Component, inject } from '@angular/core';
import { HeroCenterContentComponent } from '../../../shared/components/hero-sections/hero-center-content/hero-center-content';
import { SplitContentComponent } from '../../../shared/components/info-sections/split-content/split-content';
import { TextColumnsComponent } from '../../../shared/components/info-sections/text-columns/text-columns';
import { SplitListComponent } from '../../../shared/components/cta-sections/split-list/split-list';
import { InfoColumnsComponent } from '../../../shared/components/info-sections/info-columns/info-columns';
import { SplitAccordionComponent } from '../../../shared/components/cta-sections/split-accordion/split-accordion';
import { CtaBannerComponent } from '../../../shared/components/cta-sections/cta-banner/cta-banner';
import {
  CtaBannerConfig,
  HeroConfig,
  InfoColumnsConfig,
  SplitAccordionConfig,
  SplitContentConfig,
  SplitListConfig,
  TextColumnsConfig,
} from '../public-page.model';
import { ARISTAEUS_EXAMPLE, ARISTAEUS_FREE_QUESTIONS, ARISTAEUS_TEACHING_EXAMPLE } from '../../../core/data/aristaeus';
import { LAUNCH_OFFER, launchOfferOpen } from '../../../core/data/plans';
import { SeoService } from '../../../core/services/seo.service';
import { SEO_CONFIG } from '../../../core/services/seo.config';
import { faqPageSchema, fromAccordion, withFaq } from '../../../core/utils/faq-schema';

// Decided by the date alone, so the prerender and the browser agree (as the plans band does).
const OFFER = launchOfferOpen();

interface AristaeusPageConfig {
  hero: HeroConfig;
  demo: SplitContentConfig;
  teaching: SplitContentConfig;
  how: TextColumnsConfig;
  limits: SplitListConfig;
  plans: InfoColumnsConfig;
  questions: SplitAccordionConfig;
  ctaBanner: CtaBannerConfig;
}

/**
 * The assistant's own page (brief `ARISTAEUS-PUBLIC-SITE-2026-12-30`): what he
 * is, his two modes (one hive from its diagnosis; any beekeeping question from
 * the menu, for learners), each with a real answer, who decides what, what he sees, what each plan gives, and
 * the questions people ask about an assistant.
 *
 * Every claim here is one the API keeps: the diagnosis is the rules', the
 * model explains it and has one hive's data only when the chat is opened from
 * that hive's diagnosis (`LLMService`, `HiveContextBuilder`); ten questions a
 * month on Free and none counted on a paid plan (`ChatQuota`); the model runs
 * in the EU (the privacy page). How long an answer takes is deliberately not
 * stated (owner, 2026-12-30). Change the API, change the sentence.
 *
 * Applies its own SEO, like the other product pages, to add the FAQPage node.
 */
@Component({
  selector: 'app-aristaeus',
  standalone: true,
  imports: [
    HeroCenterContentComponent,
    SplitContentComponent,
    TextColumnsComponent,
    SplitListComponent,
    InfoColumnsComponent,
    SplitAccordionComponent,
    CtaBannerComponent,
  ],
  templateUrl: './aristaeus.html',
})
export class AristaeusComponent {
  private seoService = inject(SeoService);

  readonly page: AristaeusPageConfig = {
    hero: {
      title: 'Aristaeus, your beekeeping assistant',
      subtitle: 'Two ways to use him. Ask about one of your hives and get an answer built on its own inspections. Or ask anything about bees and learn beekeeping as you go, for your country and season.',
      image: { src: '/assets/img/bee3.webp', alt: 'Ink illustration of honeybees and linden blossom', width: 473, height: 473, priority: true },
      primaryCta: { label: 'Try it on your own hives', routerLink: '/auth/register', variant: 'primary' },
      secondaryCta: { label: 'Beekeeping software pricing »', routerLink: '/pricing', variant: 'outline' },
    },
    demo: {
      title: 'Mode one: ask about one of your hives',
      description: 'Beehive 14 was inspected in September, October and November. Each visit found fewer bees and less honey, and the last one found Nosema. This is the real answer Aristaeus gave when asked where to start.',
      chat: ARISTAEUS_EXAMPLE,
      steps: [
        { title: "The app's actions first, in order", body: 'Exactly as the diagnosis lists them, so the answer and the screen never disagree.' },
        { title: 'Then the why', body: 'What the readings mean for this colony, this month.' },
        { title: 'Then your next question', body: 'Should I change the queen now? Can it winter on one frame of honey? He keeps the thread.' },
      ],
    },
    // The second mode, named as one (owner, 2026-12-30): no hive, any question,
    // for whoever is learning.
    teaching: {
      title: 'Mode two: let him teach you beekeeping',
      description: 'Open Aristaeus from the menu, with no hive in mind, and ask whatever you would ask an experienced beekeeper. New to bees? Start here: this is a real answer to someone waiting for their first hive.',
      chat: ARISTAEUS_TEACHING_EXAMPLE,
      steps: [
        { title: 'No hive needed', body: 'It works from the first day, before you have recorded anything. None of your records are in this conversation.' },
        { title: 'For your country and season', body: 'He knows the date and the country in your profile, so spring means your spring. Without a country he asks where you are first.' },
        { title: 'One question leads to the next', body: 'Equipment, the first inspection, swarming, varroa, feeding, wintering. Ask, then ask why.' },
      ],
    },
    how: [
        { title: 'Rules decide', description: 'The moment an inspection is saved, fixed rules weigh its readings against the season and give the hive a status: OK, watch, attention or survival. No language model takes part in that.' },
        { title: 'Aristaeus explains', description: "Open the diagnosis and press Ask Aristaeus. He has that hive's inspections, treatments and local weather in front of him, and repeats the app's actions in order before adding a view of his own." },
        { title: 'You choose', description: 'He labels his opinion as an opinion and names what not to do. For a notifiable disease he sends you to your local authority: he is not a veterinarian, and says so.' },
    ],
    limits: {
      title: 'What Aristaeus sees, and what he never does',
      image: { src: '/assets/img/bee2.webp', alt: 'Ink illustration of a honeybee seen from above', width: 473, height: 473 },
      items: [
        { title: 'One hive at a time', description: 'Only the hive whose diagnosis you opened: its latest inspections, what you did to it, where it stands and the weather there. Nothing else from your account.' },
        { title: 'No invented numbers', description: 'If the records do not say it, neither does he. Doses come from the product label and your local rules, never from him.' },
        { title: 'Your conversations stay yours', description: 'Each member of a team has their own. The model runs on servers in the European Union and keeps nothing once the answer is written.' },
      ],
      cta: { label: 'Hive inspection records »', routerLink: '/inspections' },
    },
    plans: {
      title: 'On every plan',
      items: [
        { title: `${ARISTAEUS_FREE_QUESTIONS}`, description: 'Questions a month on Free' },
        { title: 'No limit', description: 'On Pro and Pro Unlimited' },
        OFFER ? { title: `${LAUNCH_OFFER.months} months`, description: 'Of Pro free for new accounts' } : { title: 'Web', description: 'On the website, beside each diagnosis' },
      ],
    },
    // Checked against the API (LLMService's instructions, ChatQuota, the
    // chat's routes) and the phone app, which has no assistant.
    questions: {
      title: 'Questions about Aristaeus',
      image: { src: '/assets/img/bee1.webp', alt: 'Ink illustration of a honeybee, wings spread', width: 417, height: 221 },
      items: [
        {
          title: 'Who is Aristaeus?',
          body: 'In Greek myth, Aristaeus is the one who taught people to keep bees. Here it is the name of the assistant inside BeehiveMind: a language model that reads what the app already knows about a hive and talks it through with you.',
        },
        {
          title: 'Can he be wrong?',
          body: "Yes, like any assistant of this kind. That is why the diagnosis does not come from him: it comes from fixed rules, and he is told to repeat the app's actions as written and to label anything beyond them as his own view. Treat what he says as a second opinion, not an instruction.",
          linkHref: '/inspections',
          linkLabel: 'What an inspection records »',
        },
        {
          title: 'Does he see all my data?',
          body: "No. A conversation opened from a hive's diagnosis carries that one hive: its latest inspections, its treatments, feedings and harvests, where it stands and the weather there. A conversation opened from the menu carries none of your records, only today's date and your country.",
          linkHref: '/privacy',
          linkLabel: 'How your data is handled »',
        },
        {
          title: 'Is he in the phone app?',
          body: 'Not yet. Aristaeus is on the website, where the diagnosis and the charts are. The phone app is for recording at the hive by voice, and what you record there is what he reads here.',
          linkHref: '/app',
          linkLabel: 'The voice beekeeping app »',
        },
      ],
    },
    ctaBanner: {
      title: 'Ask him about your own hives',
      description: OFFER
        ? `Record one inspection, open its diagnosis, and ask. New accounts start with ${LAUNCH_OFFER.months} months of Pro, with no card.`
        : 'Record one inspection, open its diagnosis, and ask. The first hive is free.',
      cta: { label: 'Get Started', routerLink: '/auth/register', variant: 'outline' },
      secondary: { label: 'How to use Aristaeus »', routerLink: '/help/aristaeus', variant: 'outline' },
    },
  };

  constructor() {
    // In the constructor, not ngOnInit, so the tags are part of the prerender.
    const seo = SEO_CONFIG['aristaeus'];
    const faq = faqPageSchema(seo.meta_title, '/aristaeus', seo.meta_description, this.page.questions.items.map(fromAccordion));
    this.seoService.applySEO(withFaq(seo, faq));
  }
}
