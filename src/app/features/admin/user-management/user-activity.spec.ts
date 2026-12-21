import { describe, expect, it } from 'vitest';
import {
  JourneyStepDetail, UserEvent, dayLabel, elapsedLabel, eventText, eventsByDay, journeyCells, lastActiveFrom,
  midSentence, momentLabel, recordSourceLabel, segmentLabel, teamLine,
} from './user-activity';

const now = new Date(2026, 11, 21, 12, 0);
const at = (d: number, h = 9, m = 14, month = 11, year = 2026) => new Date(year, month, d, h, m).toISOString();
const event = (type: string, more: Partial<UserEvent> = {}): UserEvent => ({
  id: 1, type, source: 'website', count: 1, details: null, created_at: at(21), ...more,
});

describe('days', () => {
  it('names today and yesterday by the calendar, not by hours', () => {
    expect(dayLabel(at(21, 0, 1), now)).toBe('Today');
    expect(dayLabel(at(20, 23, 59), now)).toBe('Yesterday');
    expect(dayLabel(at(14), now)).toBe('14 December');
    expect(dayLabel(at(14, 9, 0, 11, 2025), now)).toBe('14 December 2025');
    expect(momentLabel(at(12, 15, 22), now)).toBe('12 Dec, 15:22');
  });

  it('keeps a day small inside a sentence', () => {
    expect(midSentence('Today, 09:14')).toBe('today, 09:14');
    expect(midSentence('12 Dec, 15:22')).toBe('12 Dec, 15:22');
  });

  it('puts events under their day in the order they came', () => {
    const days = eventsByDay([event('opened'), event('signed_in'), event('signed_up', { created_at: at(14) })], now);
    expect(days.map((d) => [d.day, d.events.length])).toEqual([['Today', 2], ['14 December', 1]]);
  });

  it('says how long a step took', () => {
    expect(elapsedLabel(at(2, 19, 31), at(2, 19, 31))).toBe('At once');
    expect(elapsedLabel(at(2, 19, 31), at(2, 19, 32))).toBe('1 minute later');
    expect(elapsedLabel(at(2, 19, 31), at(2, 22, 31))).toBe('3 hours later');
    expect(elapsedLabel(at(2), at(5))).toBe('3 days later');
  });
});

describe('what they did', () => {
  it('counts records in words', () => {
    const sent = (count: number, details: UserEvent['details']) => eventText(event('records_sent', { count, details }));
    expect(sent(1, { record_type: 'inspection' })).toEqual({ text: 'Sent an inspection', detail: '' });
    expect(sent(6, { record_type: 'inspection', input: 'voice' })).toEqual({ text: 'Sent 6 inspections', detail: 'By voice' });
    expect(eventText(event('record_deleted')).text).toBe('Deleted a record');
  });

  it('tells the app from the website', () => {
    expect(eventText(event('opened')).text).toBe('Opened the website');
    expect(eventText(event('opened', { source: 'iphone' })).text).toBe('Opened the app');
  });

  it('says how a sign-up came, with what is known', () => {
    expect(eventText(event('signed_up', { details: { method: 'email', channel: 'google_ad', page: '/app' } })).detail)
      .toBe('With email, from: Google ad, on /app');
    expect(eventText(event('signed_up')).detail).toBe('');
  });

  it('shows a type it does not know rather than nothing', () => {
    expect(eventText(event('something_new')).text).toBe('Something new');
  });
});

describe('journey', () => {
  const step = (key: JourneyStepDetail['key'], done: boolean, more: Partial<JourneyStepDetail> = {}): JourneyStepDetail =>
    ({ key, done, at: done ? at(18, 10, 7) : null, ...more });
  const signup = { signup_source: 'website', signup_method: 'email', signup_channel: 'google_ad' };

  it('stops at the first step missing after the furthest one done', () => {
    const cells = journeyCells([
      step('signed_up', true), step('confirmed', true, { at: at(18, 10, 8) }), step('signed_in', true, { at: null }),
      step('apiary', false, { skipped: true }), step('first_record', false), step('came_back', true),
    ], 3, signup, now);

    expect(cells.map((c) => c.state)).toEqual(['done', 'done', 'done', 'now', 'later', 'done']);
    expect(cells[0].note).toBe('Website, Google ad');
    expect(cells[1].note).toBe('1 minute later');
    expect(cells[2].when).toBe('Time not recorded');
    expect([cells[3].when, cells[3].note]).toEqual(['Stopped here', 'Pressed Skip']);
    expect(cells[4].when).toBe('');
  });

  it('marks a step that was passed over', () => {
    const cells = journeyCells([step('signed_up', true), step('confirmed', false), step('signed_in', true)], 3, signup, now);
    expect(cells[1].when).toBe('Not done');
  });
});

describe('the people behind a figure', () => {
  it('reads as a sentence', () => {
    expect(segmentLabel('new.apiary', 30)).toBe('Signed up in the last 30 days and have an apiary');
    expect(segmentLabel('new.signed_up', 7)).toBe('Signed up in the last 7 days');
    expect(segmentLabel('app_sent.iphone', 365)).toBe('Sent a record from the iPhone app in the last 12 months');
    expect(segmentLabel('channel.google_ad.first_record', 90)).toBe('Signed up in the last 90 days, came from: Google ad, and sent a record');
    expect(segmentLabel('joined.2027-04.7', 30)).toBe('Signed up in April 2027, and were there again after 7 days');
  });
});

describe('labels', () => {
  it('never says more than is known', () => {
    expect(recordSourceLabel('iphone', 'voice')).toBe('iPhone, by voice');
    expect(recordSourceLabel('iphone', null)).toBe('iPhone');
    expect(recordSourceLabel('website', null)).toBe('Website, typed');
    expect(recordSourceLabel(null, null)).toBe('Not known');
    expect(lastActiveFrom(null)).toBe('or later');
    expect(lastActiveFrom('android')).toBe('Android app');
    expect(lastActiveFrom('unknown')).toBe('');
  });

  it('keeps a team of one quiet', () => {
    const team = { role: 'owner' as const, owner_id: 1, owner_name: 'Daniel Hart', member_count: 0 };
    expect(teamLine({ team })).toBeNull();
    expect(teamLine({ team: { ...team, member_count: 2 } })).toBe('Owner · 2 team members');
    expect(teamLine({ team: { ...team, role: 'editor' } })).toBe("Editor · Daniel Hart's team");
  });
});
