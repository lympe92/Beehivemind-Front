import { Beehive } from '../../../core/models/beehive.model';
import { Feeding } from '../../../core/models/feeding.model';
import { Harvest } from '../../../core/models/harvest.model';
import { Inspection } from '../../../core/models/inspection.model';
import { TreatmentSession } from '../../../core/models/treatment-session.model';
import { toDate } from '../../../shared/components/ui/calendar/calendar.model';
import { CALENDAR_KINDS, CalendarKind, calendarEvents } from './calendar-events';

const all = new Set<CalendarKind>(CALENDAR_KINDS.map(k => k.key));

const src = {
  beehives:    [{ id: 11, number: 4 }] as Beehive[],
  inspections: [{ id: 1, date: '2026-09-05', beehiveId: 11 }] as Inspection[],
  feedings:    [{ id: 1, date: '2026-09-06', beehiveId: 11 }] as Feeding[],
  harvests:    [{ id: 1, date: '2026-07-18', beehiveId: 99 }] as Harvest[],
  sessions:    [{
    id: 900,
    treatmentType: { name: 'Formic strips' },
    instances: [
      { id: 1, scheduledDate: '2026-08-17', actualDate: '2026-08-18', status: 'done' },
      { id: 2, scheduledDate: '2026-08-24', actualDate: null, status: 'done' },
      { id: 3, scheduledDate: '2027-01-10', actualDate: null, status: 'planned' },
      { id: 4, scheduledDate: '2026-08-31', actualDate: null, status: 'skipped' },
    ],
  }] as unknown as TreatmentSession[],
};

describe('calendarEvents', () => {
  it('gives each record one entry named after its hive, with ids that never collide', () => {
    const events = calendarEvents(src, all);

    expect(events.map(e => e.id)).toEqual(['inspection-1', 'feeding-1', 'harvest-1', 'treatment-1', 'treatment-2', 'treatment-3']);
    expect(events[0]).toMatchObject({ title: 'Beehive 4', label: 'Inspection', date: '2026-09-05', color: 'blue' });
    expect(events[1]).toMatchObject({ title: 'Beehive 4', label: 'Feeding', color: 'green' });
    expect(events[2]).toMatchObject({ title: 'Beehive', label: 'Harvest', color: 'orange' });
  });

  it('puts a done dose on the day it was given, a planned one on the day it is due, and leaves a skipped one out', () => {
    const doses = calendarEvents(src, new Set<CalendarKind>(['treatment']));

    expect(doses).toHaveLength(3);
    expect(doses[0]).toMatchObject({ title: 'Formic strips', label: 'Treatment', date: '2026-08-18' });
    expect(doses[1]).toMatchObject({ title: 'Formic strips', date: '2026-08-24' });
    expect(doses[2]).toMatchObject({ title: 'Formic strips (planned)', label: 'Treatment, planned', date: '2027-01-10' });
    expect(doses[2].meta).toEqual({ kind: 'treatment', id: 900 });
  });

  it('shows only the kinds that are ticked', () => {
    expect(calendarEvents(src, new Set<CalendarKind>(['feeding', 'harvest'])).map(e => e.id)).toEqual(['feeding-1', 'harvest-1']);
    expect(calendarEvents(src, new Set())).toEqual([]);
  });
});

describe('toDate', () => {
  it('reads a date without a time as that day here, whatever the time zone', () => {
    const d = toDate('2026-08-20');
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 7, 20, 0]);
  });
});
