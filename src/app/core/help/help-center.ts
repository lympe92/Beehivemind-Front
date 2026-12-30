import { StepLink, TutorialDef, TUTORIALS, TOUR } from '../onboarding/tutorials';
import { HelpVideo, videoLength } from './help-video';
import { PAGE_HELP, PageHelp, PageHelpId, pageHelpSlug } from './page-help';

/**
 * The public help center (brief HELP-CENTER-AND-VIDEOS-2026-12-24, Help center
 * design): `/help` is the index and every article is its own prerendered page
 * at `/help/<slug>`.
 *
 * One source. The first two sections are not written here: a tutorial's
 * article is its `TUTORIALS` entry and a page's article is its `PAGE_HELP`
 * entry, so a word changed there changes in the guide, in the drawer and here.
 * Only the phone articles and the account articles are written in this file.
 */

export type HelpSectionId = 'getting-started' | 'pages' | 'phone' | 'account';

export interface HelpSection {
  id: HelpSectionId;
  title: string;
  text: string;
}

export const HELP_SECTIONS: HelpSection[] = [
  { id: 'getting-started', title: 'Getting started', text: 'Seven tutorials, in the order that works. Each one is a few steps and a video.' },
  { id: 'pages', title: 'The pages of the app', text: 'What each page is for and what every button on it does.' },
  { id: 'phone', title: 'Phone app and voice', text: 'Recording at the hive with your hands on the frames.' },
  { id: 'account', title: 'Account, team, plan and data', text: 'Who can do what, what you pay for, and how to take your records with you.' },
];

/** A link into the signed-in app. Whoever is not signed in meets the sign-in page first. */
export interface HelpLink extends StepLink {
  label: string;
}

export interface HelpStep {
  title: string;
  text: string;
  link?: HelpLink;
}

export interface HelpTerm {
  label: string;
  /** A gloss under the label: a price, the phrase's pattern. */
  hint?: string;
  text: string;
  /** It removes something for good: the label is drawn in the danger colour. */
  danger?: boolean;
}

export type HelpBlock =
  | { kind: 'heading'; text: string }
  | { kind: 'text'; text: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'steps'; steps: HelpStep[]; note?: string }
  | { kind: 'terms'; terms: HelpTerm[] }
  | { kind: 'note'; label: string; text: string }
  /** Another article, as a box: a page's tutorial. */
  | { kind: 'article'; eyebrow: string; slug: string }
  /** Other articles, as a row of links. */
  | { kind: 'related'; label: string; slugs: string[] }
  /** The one button into the account. */
  | { kind: 'open'; link: HelpLink };

export interface HelpArticle {
  slug: string;
  section: HelpSectionId;
  title: string;
  /** Under the title, and the page's description. */
  lead: string;
  /** The card's line on the index. */
  summary: string;
  /** A small line under the lead: "Tutorial 3 of 7 · 3 steps". */
  meta?: string;
  /** A tutorial's place in the order, and its size, for its card: 3, "3 steps". */
  order?: number;
  count?: string;
  video?: HelpVideo;
  blocks: HelpBlock[];
  /** Questions the article answers in these words, for its `FAQPage` data. */
  faq?: { question: string; answer: string }[];
}

/** The band that closes the index and every article. */
export const HELP_CONTACT = {
  title: 'Still stuck?',
  description: 'Write to us. A person answers: one of the people who build the software.',
  cta: { label: 'Contact us', routerLink: '/contact', variant: 'outline' as const },
};

/** The tour on top of the index. */
export const HELP_TOUR = { video: TOUR.video, title: TOUR.title, text: 'the whole app in about a minute, with sound' };

// ── Getting started: one article per tutorial ──────────────────────────────

export const tutorialSlug = (id: string): string => `tutorial-${id}`;

const SIGN_IN_NOTE = 'The link under each step opens it in your account. If you are not signed in, you are asked to sign in first.';

function tutorialArticle(t: TutorialDef, index: number): HelpArticle {
  // The assistant's row is shown in the guide only where the assistant runs; an article cannot know.
  const steps = t.steps.filter(step => !step.optional);
  const pages = (Object.keys(PAGE_HELP) as PageHelpId[]).filter(id => (PAGE_HELP[id] as PageHelp).tutorial === t.id);
  const count = `${steps.length} ${steps.length === 1 ? 'step' : 'steps'}`;

  const blocks: HelpBlock[] = [
    { kind: 'heading', text: steps.length === 1 ? 'The step' : 'The steps' },
    {
      kind: 'steps',
      note: SIGN_IN_NOTE,
      steps: steps.map(step => ({
        title: step.title,
        text: step.ownerOnly ? `${step.text} Only the team's owner can do this.` : step.text,
        link: { label: step.button, ...step.link },
      })),
    },
    { kind: 'note', label: 'Afterwards', text: t.closing },
  ];
  if (t.phoneApp) blocks.push({ kind: 'article', eyebrow: 'Best at the hive, by voice', slug: 'voice-recording' });
  if (pages.length) blocks.push({ kind: 'related', label: 'The pages this tutorial uses', slugs: pages.map(pageHelpSlug) });

  return {
    slug: tutorialSlug(t.id),
    section: 'getting-started',
    title: t.title,
    lead: t.afterwards,
    summary: t.afterwards,
    meta: `Tutorial ${index + 1} of ${TUTORIALS.length} · ${count}`,
    order: index + 1,
    count,
    video: t.video,
    blocks,
  };
}

// ── The pages of the app: one article per "How this page works" entry ──────

/** Where each page lives. One apiary's page needs an apiary, so it opens the list. */
export const PAGE_LINKS: Record<PageHelpId, HelpLink> = {
  dashboard: { label: 'Open the Dashboard', path: '/user/dashboard' },
  todoList: { label: 'Open the To-Do list', path: '/user/todo/list' },
  calendar: { label: 'Open the Calendar', path: '/user/todo/calendar' },
  apiaries: { label: 'Open Apiaries', path: '/user/apiary' },
  apiaryCards: { label: 'Open Apiaries Details', path: '/user/apiary/details' },
  apiaryMap: { label: 'Open the Map', path: '/user/apiary/map' },
  apiaryView: { label: 'Open Apiaries', path: '/user/apiary' },
  beehives: { label: 'Open Beehives', path: '/user/beehives' },
  treatments: { label: 'Open Treatments', path: '/user/treatments' },
  treatmentSessions: { label: 'Open Treatment sessions', path: '/user/treatments/details' },
  inspections: { label: 'Open Inspections', path: '/user/inspections' },
  feeding: { label: 'Open Feeding', path: '/user/feeding' },
  harvest: { label: 'Open Harvest', path: '/user/harvest' },
  financial: { label: 'Open Financials', path: '/user/financial' },
  profile: { label: 'Open Profile', path: '/user/profile' },
};

/** Up to and including the first full stop. */
const firstSentence = (text: string): string => {
  const end = text.indexOf('. ');
  return end === -1 ? text : text.slice(0, end + 1);
};

function pageArticle(id: PageHelpId): HelpArticle {
  const help: PageHelp = PAGE_HELP[id];
  const blocks: HelpBlock[] = [];
  for (const note of help.notes ?? []) {
    blocks.push({ kind: 'heading', text: note.heading }, { kind: 'text', text: note.text });
  }
  blocks.push({ kind: 'heading', text: 'What you can do here' }, { kind: 'terms', terms: help.actions });
  if (help.tutorial) blocks.push({ kind: 'article', eyebrow: 'Step by step', slug: tutorialSlug(help.tutorial) });
  blocks.push({ kind: 'open', link: PAGE_LINKS[id] });

  return {
    slug: pageHelpSlug(id),
    section: 'pages',
    title: help.title,
    lead: help.about,
    summary: firstSentence(help.about),
    video: help.video,
    blocks,
  };
}

// ── Phone app and voice ────────────────────────────────────────────────────
// The ten phrases are real, taken from the mobile client's parser
// (features/voice/parsing/command-parser.ts).

const NOT_HEARD = 'The beep is the confirmation. If it does not come, the phrase was not recognised: say it again rather than carrying on, since the app records nothing it did not understand. Wind noise and a phone inside a zipped jacket are the two usual causes.';
const WRONG_HIVE = 'Say the correct hive number and keep going. Everything after a hive command belongs to that hive, so the earlier readings stay where you put them. Corrections to a finished inspection are made on the website, on the Inspections page.';
const NOT_APPEARED = 'Recordings stay on the phone until it has signal, then upload on their own. Nothing is lost while you are out of range. If a session is still pending after the phone has been online, open the app once to let it finish.';

const PHONE_ARTICLES: HelpArticle[] = [
  {
    slug: 'voice-recording',
    section: 'phone',
    title: 'Record an inspection by voice',
    lead: 'BeehiveMind listens while you work. Learn ten phrases and you never touch the screen during an inspection.',
    summary: 'Open the app at the apiary, press record, and say what you see.',
    blocks: [
      { kind: 'heading', text: 'The three steps' },
      {
        kind: 'steps',
        steps: [
          { title: 'Open and start', text: 'Open the app at the apiary, press record, and put the phone in your pocket. Recognition runs offline, so a dead spot in the field costs you nothing.' },
          { title: 'Say what you see', text: 'Name the hive, then describe it. The app confirms each recognised phrase with a short beep so you know it landed without looking.' },
          { title: 'Stop and sync', text: 'Press stop when the row is done. The inspection uploads the next time the phone has signal, and appears on the website ready to review.' },
        ],
      },
      { kind: 'heading', text: 'Harvest mode' },
      { kind: 'text', text: 'The same screen has a second mode, Harvest. Name the hive and say what it gave, "beehive number three, two kilos honey", and go on to the next. Each hive is credited with its own kilos, which is what makes its statistics true: a total typed on the website for a whole apiary is shared equally between its hives.' },
      { kind: 'related', label: 'Next', slugs: ['voice-phrases', 'voice-troubleshooting', 'voice-sync'] },
    ],
  },
  {
    slug: 'voice-phrases',
    section: 'phone',
    title: 'The ten phrases',
    lead: 'Every phrase the app understands, with an example of each.',
    summary: 'Every phrase the app understands, with an example of each.',
    blocks: [
      { kind: 'text', text: 'Quantities are always relative to a whole frame. Say a number and what it describes; the order of the phrases does not matter.' },
      {
        kind: 'terms',
        terms: [
          { label: '“Beehive number one”', hint: 'beehive <n>', text: 'Selects the hive you are about to describe. Everything after this applies to it until you name another.' },
          { label: '“Seven frames space”', hint: '<n> frames space', text: 'How many frames the box holds. Say it once per hive.' },
          { label: '“Five frames population”', hint: '<n> frames population', text: 'How many of those frames are covered by bees.' },
          { label: '“Two frames pollen”', hint: '<n> frames pollen', text: 'Frames of stored pollen. Quantities are always relative to a whole frame.' },
          { label: '“Six frames honey”', hint: '<n> frames honey', text: 'Frames of capped and uncapped honey together.' },
          { label: '“Three frames open brood”', hint: '<n> frames open brood', text: 'Eggs and uncapped larvae.' },
          { label: '“Three frames closed brood”', hint: '<n> frames closed brood', text: "Capped brood. Recorded separately so you can predict the hive's next three weeks." },
          { label: '“Queenright”', hint: 'queenright · queen seen · no queen', text: 'Whether the colony has a laying queen; “queen seen” says the same. Say the year too, “queen twenty twenty four”, to record her age.' },
          { label: '“Queen cells”', hint: 'queen cells', text: 'Marks the hive as preparing to swarm or replace its queen.' },
          { label: '“Varroa”', hint: 'varroa · nosema · american foulbrood · european foulbrood', text: 'Names a detection. Say it only when you find it; silence means absent.' },
        ],
      },
    ],
  },
  {
    slug: 'voice-troubleshooting',
    section: 'phone',
    title: 'When the app does not hear you',
    lead: 'The beep, the wrong hive, and an inspection that has not appeared.',
    summary: 'The beep, the wrong hive, and what to say again.',
    blocks: [
      { kind: 'heading', text: 'It did not hear me' },
      { kind: 'text', text: NOT_HEARD },
      { kind: 'heading', text: 'I named the wrong hive' },
      { kind: 'text', text: WRONG_HIVE },
      { kind: 'heading', text: 'My inspection has not appeared' },
      { kind: 'text', text: NOT_APPEARED },
    ],
    faq: [
      { question: 'It did not hear me', answer: NOT_HEARD },
      { question: 'I named the wrong hive', answer: WRONG_HIVE },
      { question: 'My inspection has not appeared', answer: NOT_APPEARED },
    ],
  },
  {
    slug: 'voice-sync',
    section: 'phone',
    title: 'Syncing with the website',
    lead: 'Recordings wait on the phone until it has signal, then upload on their own.',
    summary: 'Recordings wait on the phone until it has signal.',
    blocks: [
      { kind: 'text', text: 'The phone app and the website are one account. An inspection you record at the hive uploads the next time the phone has signal, and appears on the website ready to review.' },
      { kind: 'text', text: 'Nothing is lost while you are out of range. If a session is still pending after the phone has been online, open the app once to let it finish.' },
      { kind: 'text', text: 'Corrections to a finished inspection are made on the website, on the Inspections page.' },
      { kind: 'related', label: 'On the website', slugs: ['inspections'] },
    ],
  },
];

// ── Account, team, plan and data ───────────────────────────────────────────
// Owner's copy, 2026-12-26 (HELP-CENTER-SECTION-4-COPY). The prices are
// `core/data/plans.ts`; the days are Terms §3 and the API's config/billing.php.

const PROFILE: HelpLink = { label: 'Open Profile', path: '/user/profile' };

const ACCOUNT_ARTICLES: HelpArticle[] = [
  {
    slug: 'plans-and-billing',
    section: 'account',
    title: 'Plans and billing',
    lead: 'What each plan holds, how paying works, and how to change or cancel.',
    summary: 'What each plan holds, how paying works, and how to change or cancel.',
    blocks: [
      { kind: 'heading', text: 'What a plan is' },
      { kind: 'text', text: 'Every plan has every feature. What a plan adds is hives, and questions to Aristaeus: 10 a month for each person on Free, with no monthly limit on Pro and Pro Unlimited.' },
      {
        kind: 'terms',
        terms: [
          { label: 'Free', hint: '$0', text: '1 hive.' },
          { label: 'Pro', hint: '$5 a month', text: 'Up to 50 hives, in any number of apiaries.' },
          { label: 'Pro Unlimited', hint: '$10 a month', text: 'No hive limit.' },
        ],
      },
      { kind: 'text', text: 'A team works under the plan of its owner. Team members see the plan on their Profile; only the owner can change it.' },
      { kind: 'heading', text: 'Choosing a plan' },
      { kind: 'text', text: "Open Profile and find the Plan card. Press Choose Pro or Choose Pro Unlimited. You pay on Stripe's page, by card, and come back to your Profile." },
      { kind: 'text', text: 'Prices are in US dollars. At checkout Stripe shows the price in your own currency.' },
      { kind: 'text', text: 'The first 7 days of a first paid plan are free. Your card is taken at the start and first charged when the trial ends. Cancel before then and you pay nothing.' },
      { kind: 'heading', text: 'The launch offer' },
      { kind: 'text', text: 'An account opened by February 1, 2027 starts on Pro, free, for 3 months, with no card. The Plan card names the day the free months end, and we write to you a week before.' },
      { kind: 'text', text: 'Choose a plan before that day and your card is first charged on it. Choose nothing and the account moves to Free: one hive stays open, the rest can still be seen and exported, and nothing is charged. An account that had the free months does not also get the 7-day trial.' },
      { kind: 'heading', text: 'Changing plan' },
      { kind: 'text', text: 'Press Switch to… on the other plan. The change takes effect at once.' },
      { kind: 'text', text: 'Going down never deletes a record. If you have more hives than the new plan holds, the oldest stay as they are. The rest can be seen, exported and deleted, but take no new record until you move up a plan or remove a hive.' },
      { kind: 'heading', text: 'Cancelling' },
      { kind: 'text', text: 'Press Cancel plan on the Plan card.' },
      {
        kind: 'list',
        items: [
          'Within 14 days of your first payment, the plan ends at once and the whole payment comes back to your card within a few days. The card names the date.',
          'After that, the plan stays until the paid month ends and does not renew. Until then, Keep my plan undoes the cancellation.',
        ],
      },
      { kind: 'heading', text: 'Card and invoices' },
      { kind: 'text', text: "Card & invoices opens Stripe's page, where you change the card and download every invoice." },
      { kind: 'open', link: PROFILE },
    ],
  },
  {
    slug: 'aristaeus',
    section: 'account',
    title: 'Aristaeus, the assistant',
    lead: 'Ask about one of your hives, or about bees in general, and what to expect from the answer.',
    summary: 'Two modes: one hive from its diagnosis, or any beekeeping question from the menu.',
    blocks: [
      { kind: 'heading', text: 'What he is' },
      { kind: 'text', text: 'Aristaeus is the assistant on the website. He does not diagnose your hives: fixed rules do that, the moment an inspection is saved. He explains a diagnosis in plain words and answers beekeeping questions.' },
      { kind: 'heading', text: 'The first mode: one of your hives' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Open the hive\'s diagnosis: the Diagnosis button on its row in Beehives or Inspections, or on the dashboard under "Hives needing attention".',
          'Press Ask Aristaeus. The chat opens with that hive named at the top.',
          'Ask in your own words, or press one of the suggested questions.',
          'Ask the next thing. He keeps the conversation, so "and the queen?" is understood.',
        ],
      },
      { kind: 'text', text: 'In that conversation he has the hive\'s latest inspections, what you did to it (treatments, feedings, harvests), where it stands and the weather there, and the diagnosis with its actions. He repeats the app\'s actions in order, then explains.' },
      { kind: 'heading', text: 'The second mode: learning beekeeping' },
      { kind: 'text', text: 'New to bees, or meeting something for the first time? Ask him as you would ask an experienced beekeeper: what to learn before the bees arrive, how a first inspection goes, what swarming looks like, when to treat for varroa. One question leads to the next.' },
      { kind: 'text', text: 'Aristaeus in the menu opens this conversation, with none of your records in it. Inside a conversation about a hive, "Ask without it" does the same. He knows today\'s date and your country from your profile, so the answer fits your season. Without a country he asks where you are first.' },
      { kind: 'heading', text: 'What to keep in mind' },
      {
        kind: 'terms',
        terms: [
          { label: 'He can be wrong', text: 'Treat an answer as a second opinion. The app\'s diagnosis and its actions come from rules, not from him.' },
          { label: 'No doses', text: 'For a medicine he names the approach and the timing and sends you to the product label and your local rules.' },
          { label: 'Notifiable diseases', text: 'For American foulbrood, small hive beetle or Tropilaelaps he tells you to contact your local authority.' },
          { label: 'Your conversations', text: 'They are yours alone: a team member does not see them. Delete one from the list beside the chat.' },
        ],
      },
      { kind: 'heading', text: 'How many questions' },
      { kind: 'text', text: 'On the Free plan, 10 questions a month for each person. On Pro and Pro Unlimited there is no monthly limit. A question he failed to answer is not counted. The count starts again on the first of the month.' },
      { kind: 'note', label: 'On the website only', text: 'The phone app records; what you record there is what Aristaeus reads here.' },
      { kind: 'open', link: { label: 'Open Aristaeus', path: '/user/ai-chat' } },
      { kind: 'related', label: 'Related', slugs: ['tutorial-inspection', 'plans-and-billing'] },
    ],
    faq: [
      { question: 'Does Aristaeus diagnose my hives?', answer: 'No. Fixed rules read every inspection when it is saved and produce the diagnosis. Aristaeus explains it and answers questions.' },
      { question: 'How many questions can I ask Aristaeus?', answer: '10 a month for each person on the Free plan, with no monthly limit on Pro and Pro Unlimited.' },
    ],
  },
  {
    slug: 'team',
    section: 'account',
    title: 'Your team: owner and team members',
    lead: 'Invite someone to work on your apiaries with you, and what each of you can do.',
    summary: 'The owner invites; team members do everything else.',
    blocks: [
      { kind: 'heading', text: 'Who is who' },
      { kind: 'text', text: 'Whoever signs up owns a team of one. Everyone the owner invites is a team member, with an account of their own.' },
      { kind: 'text', text: 'The records belong to the team, not to a person. Everyone in it sees and edits the same apiaries, hives, inspections, feedings, harvests, treatments and costs.' },
      {
        kind: 'terms',
        terms: [
          { label: 'Everyone', text: 'Views and edits every record, and exports.' },
          { label: 'The owner only', text: 'Invites and removes people, and chooses and pays for the plan.' },
        ],
      },
      { kind: 'heading', text: 'Inviting someone' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Open Profile and find the Team members card. Only the owner has it.',
          'Press Invite member and enter their email address.',
          'They get an email with a link to create their account. The link works for 7 days.',
        ],
      },
      { kind: 'text', text: 'Until they accept, the invitation shows as Pending. An expired one shows as Expired: press Resend to send it again. Cancel withdraws an invitation that has not been accepted.' },
      { kind: 'heading', text: 'Who added what' },
      { kind: 'text', text: "A record's details show who added it and when." },
      { kind: 'heading', text: 'Removing someone' },
      { kind: 'text', text: 'Press Remove on their row. Their account is deleted and they can no longer sign in. Everything they added stays in your team, and shows as added by a former team member.' },
      { kind: 'heading', text: 'If you are a team member' },
      { kind: 'text', text: 'Your Profile names the team you are in. You can leave by deleting your account: what you added stays with the team.' },
      { kind: 'open', link: { label: 'Invite a team member', path: '/user/profile', queryParams: { add: 'invite' } } },
    ],
  },
  {
    slug: 'export',
    section: 'account',
    title: 'Export your data',
    lead: 'Take your records out as a file, one page at a time or the whole account.',
    summary: 'One file per page, or the whole account from Profile.',
    blocks: [
      { kind: 'text', text: 'Your records are yours on every plan, the free one included. Exporting copies them. Nothing is removed from BeehiveMind.' },
      { kind: 'heading', text: 'One page' },
      { kind: 'text', text: 'Inspections, Feeding and Harvest have Export in the filter bar, and Financials has it above the costs. The file holds what the page is showing: set the filter first, then choose CSV or Excel.' },
      { kind: 'heading', text: 'The whole account' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Open Profile and find the Your data card.',
          'Tick the sections you want: Inspections, Harvest, Feeding, Costs, Apiaries & beehives, Treatments, To-dos. All are ticked to begin with.',
          'Choose the dates: All time, This year or Last 12 months.',
          'Choose the format: CSV gives a file per section, Excel a sheet per section.',
          'Press Export.',
        ],
      },
      { kind: 'text', text: 'The card shows when you last exported.' },
      { kind: 'heading', text: 'Before you delete an account' },
      { kind: 'text', text: 'Deleting is permanent, so export first. If you own a team, your team members lose their accounts with yours: tell them to export what they want to keep.' },
      { kind: 'open', link: { label: 'Open Your data', path: '/user/profile', queryParams: { show: 'data' } } },
    ],
  },
  {
    slug: 'signing-in',
    section: 'account',
    title: 'Signing in and two-step verification',
    lead: 'Email or Google, a forgotten password, and a second step for sign-in.',
    summary: 'Email or Google, a forgotten password, and a second step for sign-in.',
    blocks: [
      { kind: 'heading', text: 'Two ways to sign in' },
      {
        kind: 'terms',
        terms: [
          { label: 'Email and password', text: 'The password has at least 8 characters, with a capital letter, a lowercase letter and a number.' },
          { label: 'Google', text: 'Press Continue with Google. There is no password to remember.' },
        ],
      },
      { kind: 'text', text: 'An account made with Google can also get a password: on Profile, under Security, press Set password. After that both ways work.' },
      { kind: 'text', text: 'The phone app and the website use the same account.' },
      { kind: 'heading', text: 'A forgotten password' },
      { kind: 'text', text: 'On the sign-in page press Forgot password? and enter your email address. We send a link that sets a new one.' },
      { kind: 'text', text: 'After several wrong attempts the sign-in page asks you to wait a few minutes before trying again.' },
      { kind: 'heading', text: 'Two-step verification' },
      { kind: 'text', text: 'With it on, signing in asks for your password and then a 6-digit code from an authenticator app on your phone. To turn it on:' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Open Profile and find Security. Press Enable 2FA.',
          'Scan the QR code with your authenticator app. If you cannot scan it, enter the key shown under it by hand.',
          'Enter the 6-digit code the app shows and press Confirm & activate.',
          'Save the backup codes somewhere safe. Each one works once.',
        ],
      },
      { kind: 'heading', text: 'If you lose your phone' },
      { kind: 'text', text: 'On the code screen, enter one of your backup codes instead of the 6-digit code.' },
      { kind: 'text', text: 'Regenerate backup codes gives you a new set and cancels the old one. It asks for a code from your authenticator app.' },
      { kind: 'text', text: "Without the phone and without a backup code, write to us from the account's email address." },
      { kind: 'heading', text: 'Turning it off' },
      { kind: 'text', text: 'Press Disable 2FA and enter your password.' },
      { kind: 'open', link: PROFILE },
    ],
  },
  {
    slug: 'delete-account',
    section: 'account',
    title: 'Delete your account',
    lead: 'What goes with it, for an owner and for a team member, and how to do it.',
    summary: 'What goes with it, for an owner and for a team member.',
    blocks: [
      { kind: 'text', text: 'Deleting is permanent. There is no recycle bin and no waiting period. Export anything you want to keep first: Profile, Your data.' },
      { kind: 'heading', text: 'How' },
      {
        kind: 'list',
        ordered: true,
        items: [
          'Open Profile and go to Danger zone, the last card.',
          'Enter your password. An account that signs in with Google only is not asked for one.',
          'Press Delete account and confirm.',
        ],
      },
      { kind: 'text', text: 'The phone app has the same button on the More tab.' },
      { kind: 'heading', text: 'If you own the team' },
      { kind: 'text', text: 'Deleting your account deletes the team:' },
      {
        kind: 'list',
        items: [
          'every apiary, hive, inspection, feeding, harvest, treatment and cost, including what your team members added;',
          'the account of every team member;',
          'any invitation not yet accepted.',
        ],
      },
      { kind: 'text', text: 'The card names the team members whose accounts will go before you confirm.' },
      { kind: 'heading', text: 'If you are a team member' },
      { kind: 'text', text: 'Only your account is deleted. Everything you added stays with the team, and shows as added by a former team member.' },
      { kind: 'heading', text: 'If you are on a paid plan' },
      { kind: 'text', text: 'The plan ends when the account is deleted.' },
      {
        kind: 'list',
        items: [
          'Within 14 days of your first payment, the whole payment comes back to your card.',
          'After that, the days left in the month are not refunded. To use them, cancel the plan first and delete the account when it ends.',
        ],
      },
      { kind: 'heading', text: 'If you cannot sign in' },
      { kind: 'text', text: 'Write to info@beehivemind.tech from the account\'s email address, with the subject "Delete my account". We answer within 30 days, normally much sooner.' },
      { kind: 'heading', text: 'What we keep' },
      { kind: 'text', text: 'Nothing that identifies you stays in the live system. Backups hold a deleted account for up to 4 weeks and are then deleted. Invoices for a paid plan are kept as tax law requires.' },
      { kind: 'related', label: 'Before you delete', slugs: ['export'] },
    ],
  },
];

// ── The whole set ──────────────────────────────────────────────────────────

export const HELP_ARTICLES: HelpArticle[] = [
  ...TUTORIALS.map(tutorialArticle),
  ...(Object.keys(PAGE_HELP) as PageHelpId[]).map(pageArticle),
  ...PHONE_ARTICLES,
  ...ACCOUNT_ARTICLES,
];

const BY_SLUG = new Map(HELP_ARTICLES.map(article => [article.slug, article]));

export function helpArticle(slug: unknown): HelpArticle | null {
  return (typeof slug === 'string' && BY_SLUG.get(slug)) || null;
}

export function helpSection(id: HelpSectionId): HelpSection {
  return HELP_SECTIONS.find(section => section.id === id)!;
}

export function sectionArticles(id: HelpSectionId): HelpArticle[] {
  return HELP_ARTICLES.filter(article => article.section === id);
}

/** The articles before and after one, inside its section. */
export function neighbours(article: HelpArticle): { previous: HelpArticle | null; next: HelpArticle | null } {
  const list = sectionArticles(article.section);
  const at = list.indexOf(article);
  return { previous: list[at - 1] ?? null, next: list[at + 1] ?? null };
}

/** What a card says about its video: `0:47`. */
export const cardLength = (article: HelpArticle): string => videoLength(article.video?.seconds);

// ── Search ─────────────────────────────────────────────────────────────────

/** Every sentence an article shows, in reading order; the first is its lead. */
function sentences(article: HelpArticle): string[] {
  const out = [article.lead];
  for (const block of article.blocks) {
    switch (block.kind) {
      case 'heading':
      case 'text':
        out.push(block.text);
        break;
      case 'list':
        out.push(...block.items);
        break;
      case 'steps':
        for (const step of block.steps) out.push(`${step.title}: ${step.text}`);
        break;
      case 'terms':
        for (const term of block.terms) out.push(`${term.label}: ${term.text}`);
        break;
      case 'note':
        out.push(block.text);
        break;
    }
  }
  return out;
}

const INDEX = HELP_ARTICLES.map(article => ({ article, title: article.title.toLowerCase(), lines: sentences(article) }));

/** A piece of text cut at the match, so the template can mark it without HTML. */
export interface Marked {
  before: string;
  match: string;
  after: string;
}

export interface HelpHit {
  article: HelpArticle;
  section: string;
  title: Marked;
  line: Marked;
}

function mark(text: string, query: string): Marked {
  const at = text.toLowerCase().indexOf(query);
  if (at === -1) return { before: text, match: '', after: '' };
  return { before: text.slice(0, at), match: text.slice(at, at + query.length), after: text.slice(at + query.length) };
}

/**
 * The articles that mention a word, titles first. Runs in the browser over
 * the thirty-odd articles; a query under two letters finds nothing.
 */
export function searchHelp(raw: string): HelpHit[] {
  const query = raw.trim().toLowerCase();
  if (query.length < 2) return [];

  const hits: (HelpHit & { rank: number })[] = [];
  for (const entry of INDEX) {
    const inTitle = entry.title.includes(query);
    const line = entry.lines.find(text => text.toLowerCase().includes(query));
    if (!inTitle && !line) continue;
    hits.push({
      article: entry.article,
      section: helpSection(entry.article.section).title,
      title: mark(entry.article.title, query),
      line: mark(line ?? entry.article.lead, query),
      rank: inTitle ? 0 : 1,
    });
  }
  return hits.sort((a, b) => a.rank - b.rank);
}
