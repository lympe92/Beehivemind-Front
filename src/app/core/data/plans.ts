import { PricingOffer, PricingTier } from '../../shared/components/cta-sections/pricing-tiers/pricing-tiers.model';
import { ARISTAEUS_FREE_QUESTIONS } from './aristaeus';

/**
 * The plans as the public pages show them: one hive free, up to fifty for $5 a
 * month, more than fifty for $10 (the owner's pricing of 2026-10-15, in dollars
 * since 2026-12-27). /pricing and the home page's band both read this, so a
 * price changes in one place; so do `SOFTWARE_APPLICATION.offers`
 * (seo.config.ts), the llms.txt lines in server.ts, Terms §3, the help
 * center's "Plans and billing" and on the API config/billing.php.
 *
 * Every plan has every feature: what a plan buys is hives, and questions to
 * Aristaeus beyond the free plan's ten a month. A first paid plan
 * starts with a 7-day free trial (config/billing.php `trial_days`).
 */
const FREE: PricingTier = {
  name: 'Free',
  price: '$0',
  period: 'forever',
  forWhom: 'One hive, to try it on your own bees.',
  includes: ['1 hive', 'Every feature, voice included', `Aristaeus, the assistant: ${ARISTAEUS_FREE_QUESTIONS} questions a month`, 'Offline recording', 'Your data exportable at any time'],
  cta: { label: 'Create an account', routerLink: '/auth/register' },
  note: 'No card needed',
};

const PRO_INCLUDES = ['Up to 50 hives, in any number of apiaries', 'Aristaeus, the assistant, with no monthly limit', 'Treatment schedules and reminders', 'Costs and income per hive', 'Weather per apiary', 'QR labels for every hive'];

const PRO: PricingTier = {
  name: 'Pro',
  price: '$5',
  period: '/ month',
  featured: true,
  forWhom: 'The working beekeeper, up to fifty hives.',
  includes: ['7 days free to start', ...PRO_INCLUDES],
  cta: { label: 'Start with Pro', routerLink: '/auth/register' },
  note: 'Card at checkout',
};

const PRO_UNLIMITED: PricingTier = {
  name: 'Pro Unlimited',
  price: '$10',
  period: '/ month',
  forWhom: 'Larger operations, more than fifty hives.',
  includes: ['7 days free to start', 'No hive limit', 'Everything in Pro'],
  cta: { label: 'Start with Pro Unlimited', routerLink: '/auth/register' },
  note: 'Card at checkout',
};

/**
 * The launch offer (brief PRICING-PROMO-USD-2026-12-27): an account opened up
 * to `endsAt` starts on Pro for three months, with no card. The API decides
 * who gets it (config/billing.php `offer`, kept equal to this); the pages only
 * say so. After `endsAt` the pages show the plans as they were, without a
 * deploy: `launchOfferOpen()` is asked on every render.
 */
export const LAUNCH_OFFER = {
  months: 3,
  endsAt: '2027-02-01T23:59:59Z',
  /** "February 1": the last day, as the pages write it. */
  lastDay: 'February 1',
};

export function launchOfferOpen(now: Date = new Date()): boolean {
  return now.getTime() <= Date.parse(LAUNCH_OFFER.endsAt);
}

/** Pro while the offer runs: nothing for three months, then its price. */
const PRO_ON_OFFER: PricingTier = {
  ...PRO,
  price: '$0',
  period: `for ${LAUNCH_OFFER.months} months`,
  then: `then ${PRO.price} ${PRO.period}`,
  includes: PRO_INCLUDES,
  cta: { label: `Start ${LAUNCH_OFFER.months} months free`, routerLink: '/auth/register' },
  note: 'No card needed to start',
};

/** The three plans, as they read with the launch offer running or without it. */
export function planTiers(offer: boolean): PricingTier[] {
  return [FREE, offer ? PRO_ON_OFFER : PRO, PRO_UNLIMITED];
}

export const PLAN_TIERS: PricingTier[] = planTiers(false);

/** The box above the plans while the offer runs. */
export const LAUNCH_OFFER_BOX: PricingOffer = {
  label: `Launch offer · until ${LAUNCH_OFFER.lastDay}`,
  title: `Pro is free for your first ${LAUNCH_OFFER.months} months`,
  text: `Every new account starts on Pro, with no card. When the ${LAUNCH_OFFER.months} months end you choose a plan, or stay on Free with one hive. Nothing is charged by itself.`,
  cta: { label: 'Create an account', routerLink: '/auth/register' },
};

/** The one line the sign-up form and the top of every public page say. */
export const LAUNCH_OFFER_LINE = `Pro is free for your first ${LAUNCH_OFFER.months} months. No card needed.`;

/**
 * Shown above the plans while everything is free for everyone (the admin
 * console's switch, read from GET billing/plans in the browser).
 */
export const FREE_FOR_ALL_NOTE =
  'Right now everything is free for everyone: every feature, no hive limit, nothing to pay. The plans below apply once paid plans start.';
