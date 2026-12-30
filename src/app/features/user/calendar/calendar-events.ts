import { Beehive, beehiveLabel } from '../../../core/models/beehive.model';
import { Feeding } from '../../../core/models/feeding.model';
import { Harvest } from '../../../core/models/harvest.model';
import { Inspection } from '../../../core/models/inspection.model';
import { TreatmentSession } from '../../../core/models/treatment-session.model';
import { CalendarEvent } from '../../../shared/components/ui/calendar/calendar.model';

export type CalendarKind = 'inspection' | 'feeding' | 'harvest' | 'treatment';

export interface CalendarKindDef {
  key: CalendarKind;
  /** The legend's word, plural. */
  label: string;
  /** One of the calendar's named colours. */
  color: string;
  /** The page an entry of this kind opens. */
  path: string;
}

/** The four kinds, in the legend's order (brief `CALENDAR-ALL-RECORDS-2026-12-30`). */
export const CALENDAR_KINDS: CalendarKindDef[] = [
  { key: 'inspection', label: 'Inspections', color: 'blue',   path: '/user/inspections' },
  { key: 'feeding',    label: 'Feedings',    color: 'green',  path: '/user/feeding' },
  { key: 'harvest',    label: 'Harvests',    color: 'orange', path: '/user/harvest' },
  { key: 'treatment',  label: 'Treatments',  color: 'purple', path: '/user/treatments/details' },
];

export interface CalendarEventMeta {
  kind: CalendarKind;
  id: number;
}

export interface CalendarSources {
  inspections: Inspection[];
  feedings: Feeding[];
  harvests: Harvest[];
  sessions: TreatmentSession[];
  beehives: Beehive[];
}

/**
 * Everything the calendar shows, of the kinds asked for. A record is one entry
 * per hive on its date. A treatment is one entry per dose: a done dose on the
 * day it was given, a planned one on the day it is due (the only entries that
 * can lie in the future), a skipped one nowhere.
 */
export function calendarEvents(src: CalendarSources, shown: ReadonlySet<CalendarKind>): CalendarEvent[] {
  const hives = new Map(src.beehives.map(b => [b.id, b]));
  const hive  = (id: number): string => {
    const b = hives.get(id);
    return b ? beehiveLabel(b) : 'Beehive';
  };
  const color = (kind: CalendarKind): string => CALENDAR_KINDS.find(k => k.key === kind)!.color;

  const record = (kind: CalendarKind, label: string, rows: { id: number; date: string; beehiveId: number }[]): CalendarEvent[] =>
    !shown.has(kind) ? [] : rows.map(r => ({
      id:    `${kind}-${r.id}`,
      title: hive(r.beehiveId),
      label,
      date:  r.date,
      color: color(kind),
      meta:  { kind, id: r.id } satisfies CalendarEventMeta,
    }));

  const doses: CalendarEvent[] = !shown.has('treatment') ? [] : src.sessions.flatMap(s => {
    const name = s.treatmentType?.name || 'Treatment';
    return s.instances
      .filter(i => i.status !== 'skipped')
      .map(i => {
        const done = i.status === 'done';
        return {
          id:    `treatment-${i.id}`,
          title: done ? name : `${name} (planned)`,
          label: done ? 'Treatment' : 'Treatment, planned',
          date:  done ? (i.actualDate ?? i.scheduledDate) : i.scheduledDate,
          color: color('treatment'),
          meta:  { kind: 'treatment', id: s.id } satisfies CalendarEventMeta,
        };
      });
  });

  return [
    ...record('inspection', 'Inspection', src.inspections),
    ...record('feeding', 'Feeding', src.feedings),
    ...record('harvest', 'Harvest', src.harvests),
    ...doses,
  ];
}
