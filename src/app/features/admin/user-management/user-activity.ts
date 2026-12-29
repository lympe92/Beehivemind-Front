import { formatDate } from '@angular/common';

/**
 * What the Users list, a user's page and Statistics say about activity: the
 * API's shapes and the words for them. Pure, so the words are tested without a
 * page. The API sends moments in UTC; they are read here on the admin's clock.
 */

export type JourneyStep = 'signed_up' | 'confirmed' | 'signed_in' | 'apiary' | 'first_record' | 'came_back';
export type ActivitySource = 'iphone' | 'android' | 'website' | 'unknown';

export const JOURNEY: readonly { key: JourneyStep; label: string }[] = [
  { key: 'signed_up', label: 'Signed up' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'signed_in', label: 'Signed in' },
  { key: 'apiary', label: 'Apiary' },
  { key: 'first_record', label: 'First record' },
  { key: 'came_back', label: 'Came back' },
];

export interface AdminUserTeam {
  role: 'owner' | 'editor';
  owner_id: number;
  owner_name: string;
  /** Editors in the team, the owner not counted. */
  member_count: number;
}

/** A row's activity. Absent for anyone below admin. */
export interface UserActivity {
  step: number;
  done: JourneyStep[];
  last_active_at: string | null;
  /** Null with a date: known only from what the account left behind, so "or later". */
  last_active_source: ActivitySource | null;
  /** The team's hives. */
  hives: number;
  /** The records this account added itself. */
  records: number;
  app_records: number;
  apps: { platform: ActivitySource; version: string | null; build: string | null }[];
}

export interface AdminUser {
  id: number;
  name: string;
  surname: string;
  email: string;
  status: 'active' | 'suspended' | 'banned';
  /** For an editor, the team owner's plan: an editor has none of their own. */
  plan: 'free' | 'pro' | 'pro_unlimited' | 'enterprise';
  team: AdminUserTeam | null;
  country: string | null;
  email_verified: boolean;
  is_test: boolean;
  created_at: string;
  activity?: UserActivity;
}

export interface UserEvent {
  id: number;
  type: string;
  source: ActivitySource;
  count: number;
  details: Partial<Record<'method' | 'channel' | 'page' | 'version' | 'record_type' | 'input' | 'section' | 'format' | 'plan', string>> | null;
  created_at: string;
}

export interface JourneyStepDetail {
  key: JourneyStep;
  done: boolean;
  /** Null on a step that was done before the log began. */
  at: string | null;
  skipped?: boolean;
  source?: ActivitySource | null;
  input?: string | null;
}

const PLANS: Record<string, string> = { free: 'Free', pro: 'Pro', pro_unlimited: 'Pro Unlimited', enterprise: 'Enterprise' };
const SOURCES: Record<string, string> = { iphone: 'iPhone', android: 'Android', website: 'Website' };
const CHANNELS: Record<string, string> = {
  google_ad: 'Google ad',
  google_search: 'Google search',
  direct: 'Directly',
  other: 'Another website',
  app_store: 'App Store',
  google_play: 'Google Play',
};
const METHODS: Record<string, string> = { email: 'email', google: 'Google', apple: 'Apple', invite: 'an invitation' };
const RECORDS: Record<string, [string, string]> = {
  inspection: ['an inspection', 'inspections'],
  feeding: ['a feeding', 'feedings'],
  harvest: ['a harvest', 'harvests'],
};

export const planLabel = (plan: string | undefined): string => (plan ? (PLANS[plan] ?? plan) : '');
export const sourceLabel = (source: string | null | undefined): string => (source ? (SOURCES[source] ?? '') : '');
export const channelLabel = (channel: string | null | undefined): string => (channel ? (CHANNELS[channel] ?? '') : '');
export const methodLabel = (method: string | null | undefined): string => (method ? (METHODS[method] ?? '') : '');
export const capital = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/** "3 hives", "1 hive". */
export function plural(n: number, one: string, many = `${one}s`): string {
  return `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`;
}

/** "iPhone, by voice", "Website, typed"; the source alone while the app does not say which. */
export function recordSourceLabel(source: string | null | undefined, input: string | null | undefined): string {
  const from = sourceLabel(source) || 'Not known';
  if (input === 'voice') return `${from}, by voice`;
  return source === 'website' || input === 'typed' ? `${from}, typed` : from;
}

export function appVersion(app: { version: string | null; build: string | null }): string {
  if (app.version) return `Version ${app.version}`;
  return app.build ? `Build ${app.build}` : 'Version not known';
}

function dayStart(d: Date): number {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

/** "Today", "Yesterday", "14 December", and the year once it is another one. */
export function dayLabel(iso: string, now = new Date(), month: 'MMM' | 'MMMM' = 'MMMM'): string {
  const at = new Date(iso);
  const days = Math.round((dayStart(now) - dayStart(at)) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return formatDate(at, at.getFullYear() === now.getFullYear() ? `d ${month}` : `d ${month} y`, 'en-US');
}

export const timeLabel = (iso: string): string => formatDate(iso, 'HH:mm', 'en-US');

/** "Today, 09:14", "12 Dec, 15:22". */
export function momentLabel(iso: string, now = new Date()): string {
  return `${dayLabel(iso, now, 'MMM')}, ${timeLabel(iso)}`;
}

/** The same inside a sentence: "last one today, 09:14", "since 21 Dec". */
export const midSentence = (label: string): string => label.replace(/^(Today|Yesterday)/, (day) => day.toLowerCase());

/** Under a "last active" date: where from, or that the date is only the latest one known. */
export function lastActiveFrom(source: ActivitySource | null): string {
  if (source === null) return 'or later';
  return source === 'iphone' || source === 'android' ? `${sourceLabel(source)} app` : sourceLabel(source);
}

/** "2 minutes later". */
export function elapsedLabel(from: string, to: string): string {
  const minutes = Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60_000);
  if (minutes < 1) return 'At once';
  if (minutes < 60) return `${plural(minutes, 'minute')} later`;
  if (minutes < 60 * 24) return `${plural(Math.round(minutes / 60), 'hour')} later`;
  return `${plural(Math.round(minutes / 1440), 'day')} later`;
}

/** Under the name: whose team an editor is in, or how many editors an owner has. A team of one says nothing. */
export function teamLine(user: Pick<AdminUser, 'team'>): string | null {
  const team = user.team;
  if (!team) return null;
  if (team.role === 'editor') return `Editor · ${team.owner_name}'s team`;
  return team.member_count > 0 ? `Owner · ${plural(team.member_count, 'team member')}` : null;
}

export interface JourneyCell {
  key: JourneyStep;
  label: string;
  /** `now` is where the account stopped. */
  state: 'done' | 'now' | 'later';
  when: string;
  note: string;
}

/** The six steps of one account, each with when and how. `step` is the furthest one done, 1 to 6. */
export function journeyCells(
  steps: JourneyStepDetail[],
  step: number,
  signup: { signup_source: string | null; signup_method: string | null; signup_channel: string | null },
  now = new Date(),
): JourneyCell[] {
  const signedUp = steps[0]?.at ?? null;

  return steps.map((s, i) => {
    const state = s.done ? 'done' : i === step ? 'now' : 'later';
    const when = s.done
      ? s.at ? momentLabel(s.at, now) : 'Time not recorded'
      : state === 'now' ? 'Stopped here' : i < step ? 'Not done' : '';

    let note = '';
    if (s.key === 'signed_up') {
      note = [sourceLabel(signup.signup_source), channelLabel(signup.signup_channel)].filter(Boolean).join(', ');
    } else if (s.key === 'confirmed' && s.done && s.at && signedUp) {
      note = signup.signup_method === 'google' || signup.signup_method === 'apple'
        ? `By ${methodLabel(signup.signup_method)}`
        : elapsedLabel(signedUp, s.at);
    } else if (s.key === 'apiary' && !s.done && s.skipped) {
      note = 'Pressed Skip';
    } else if (s.key === 'first_record' && s.done && s.source) {
      note = recordSourceLabel(s.source, s.input);
    }

    return { key: s.key, label: JOURNEY.find((j) => j.key === s.key)?.label ?? s.key, state, when, note };
  });
}

/** One line of "What they did": the action, and the detail under it. */
export function eventText(e: UserEvent): { text: string; detail: string } {
  const d = e.details ?? {};
  const record = RECORDS[d.record_type ?? ''] ?? ['a record', 'records'];
  const records = (verb: string) => `${verb} ${e.count === 1 ? record[0] : `${e.count} ${record[1]}`}`;
  const plain = (text: string, detail = '') => ({ text, detail });

  switch (e.type) {
    case 'signed_up':
      return plain('Signed up', capital([
        d.method ? `with ${methodLabel(d.method)}` : '',
        d.channel ? `from: ${channelLabel(d.channel)}` : '',
        d.page ? `on ${d.page}` : '',
      ].filter(Boolean).join(', ')));
    case 'confirmed': return plain('Confirmed the email');
    case 'signed_in': return plain('Signed in');
    case 'app_first_sign_in':
      return plain('Signed in to the app for the first time', d.version ? `Version ${d.version}` : '');
    case 'opened': return plain(e.source === 'website' ? 'Opened the website' : 'Opened the app');
    case 'wizard_skipped': return plain('Skipped the first apiary');
    case 'guide_closed': return plain('Closed the Getting started guide');
    case 'apiary_added': return plain('Added an apiary');
    case 'hives_added': return plain(`Added ${plural(e.count, 'hive')}`);
    case 'hives_moved': return plain(`Moved ${plural(e.count, 'hive')} to another apiary`);
    case 'records_sent':
      return plain(records('Sent'), d.input === 'voice' ? 'By voice' : d.input === 'typed' ? 'Typed' : '');
    case 'record_edited': return plain(records('Edited'));
    case 'record_deleted': return plain(records('Deleted'));
    case 'diagnosis_read': return plain(e.count === 1 ? 'Read a diagnosis' : `Read ${e.count} diagnoses`);
    case 'treatment_added': return plain('Applied a treatment');
    case 'cost_added': return plain('Added a cost');
    case 'exported':
      return d.section === 'account'
        ? plain('Exported the whole account', (d.format ?? '').toUpperCase())
        : plain('Exported records', [capital(d.section ?? ''), (d.format ?? '').toUpperCase()].filter(Boolean).join(', '));
    case 'calendar_opened': return plain('Opened the calendar');
    case 'member_invited': return plain('Invited a team member');
    case 'plan_changed': return plain(`Moved to ${planLabel(d.plan)}`);
    default: return plain(capital(e.type.replace(/_/g, ' ')));
  }
}

export interface EventDay {
  day: string;
  events: (UserEvent & { time: string; text: string; detail: string; from: string })[];
}

/** The lines under their days, in the order the API sent them: newest first. */
export function eventsByDay(events: UserEvent[], now = new Date()): EventDay[] {
  const days: EventDay[] = [];
  for (const e of events) {
    const day = dayLabel(e.created_at, now);
    if (days.at(-1)?.day !== day) days.push({ day, events: [] });
    days.at(-1)!.events.push({ ...e, ...eventText(e), time: timeLabel(e.created_at), from: sourceLabel(e.source) });
  }
  return days;
}

// ── Statistics ─────────────────────────────────────────────

export const PERIODS = [
  { days: 7, label: 'Last 7 days' },
  { days: 30, label: 'Last 30 days' },
  { days: 90, label: 'Last 90 days' },
  { days: 365, label: 'Last 12 months' },
] as const;

export const SIGNUP_CHANNELS: Record<string, string> = {
  google_ad: 'Google ad',
  google_search: 'Google search',
  store: 'App Store or Google Play',
  other: 'Another website',
  direct: 'Directly',
  unknown: 'Not known',
};
export const SIGNUP_METHODS: Record<string, string> = {
  email: 'Email', google: 'Google', apple: 'Apple', invite: 'An invitation', unknown: 'Not known',
};
export const FEATURES: Record<string, string> = {
  diagnosis: 'Diagnosis', calendar: 'Calendar', treatments: 'Treatments', costs: 'Costs', export: 'Export',
};
const USED: Record<string, string> = {
  diagnosis: 'Read a diagnosis', calendar: 'Opened the calendar', treatments: 'Applied a treatment', costs: 'Added a cost', export: 'Exported records',
};
const STEP_DONE: Record<string, string> = {
  confirmed: 'confirmed the email', signed_in: 'signed in', apiary: 'have an apiary', first_record: 'sent a record', came_back: 'came back another day',
};

/** "2027-04" as "April 2027". */
export const monthLabel = (month: string): string => formatDate(`${month}-01T12:00:00`, 'MMMM y', 'en-US');
export const countryLabel = (country: string): string => (country === 'unknown' ? 'Not known' : country);

/**
 * The people behind a figure in Statistics, in words, over the Users list the
 * figure opened. The names are the API's (UserSegments).
 */
export function segmentLabel(segment: string, days: number): string {
  const [name, of, also] = segment.split('.');
  const period = `in the ${(PERIODS.find((p) => p.days === days) ?? PERIODS[1]).label.toLowerCase()}`;
  const app = of ? `the ${sourceLabel(of)} app` : 'the app';

  switch (name) {
    case 'new': return `Signed up ${period}${of && STEP_DONE[of] ? ` and ${STEP_DONE[of]}` : ''}`;
    case 'active': return `Active ${period}`;
    case 'app': return `Signed in to ${app}`;
    case 'app_active': return `Used ${app} ${period}`;
    case 'app_sent': return `Sent a record from ${app} ${period}`;
    case 'used': return `${USED[of] ?? ''} ${period}`;
    case 'channel': return `Signed up ${period}, came from: ${SIGNUP_CHANNELS[of] ?? ''}${also ? ', and sent a record' : ''}`;
    case 'method': return `Signed up with: ${SIGNUP_METHODS[of] ?? ''}`;
    case 'trial': return 'In the free trial';
    case 'joined': return `Signed up in ${monthLabel(of)}${also ? `, and were there again after ${also} days` : ''}`;
    default: return '';
  }
}
