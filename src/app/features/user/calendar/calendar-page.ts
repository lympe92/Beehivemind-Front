import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { CalendarComponent } from '../../../shared/components/ui/calendar/calendar';
import { CalendarEvent, chipBackground, chipBar } from '../../../shared/components/ui/calendar/calendar.model';
import { InspectionsActions } from '../../../store/inspections/inspections.actions';
import { selectAllInspections } from '../../../store/inspections/inspections.selectors';
import { FeedingActions } from '../../../store/feeding/feeding.actions';
import { selectAllFeeding } from '../../../store/feeding/feeding.selectors';
import { HarvestActions } from '../../../store/harvest/harvest.actions';
import { selectAllHarvest } from '../../../store/harvest/harvest.selectors';
import { TreatmentSessionsActions } from '../../../store/treatment-sessions/treatment-sessions.actions';
import { selectAllTreatmentSessions } from '../../../store/treatment-sessions/treatment-sessions.selectors';
import { ApiariesActions } from '../../../store/apiaries/apiaries.actions';
import { selectAllApiaries } from '../../../store/apiaries/apiaries.selectors';
import { BeehivesActions } from '../../../store/beehives/beehives.actions';
import { selectAllBeehives } from '../../../store/beehives/beehives.selectors';
import { inlineErrors } from '../../../core/interceptors/error.interceptor';
import { RequestService } from '../../../core/services/request.service';
import { CALENDAR_KINDS, CalendarEventMeta, CalendarKind, calendarEvents } from './calendar-events';

@Component({
  selector: 'app-calendar-page',
  standalone: true,
  imports: [CalendarComponent],
  templateUrl: './calendar-page.html',
  styleUrl: './calendar-page.scss',
})
export class CalendarPageComponent implements OnInit {
  private store   = inject(Store);
  private router  = inject(Router);
  private request = inject(RequestService);

  private inspections = this.store.selectSignal(selectAllInspections);
  private feedings    = this.store.selectSignal(selectAllFeeding);
  private harvests    = this.store.selectSignal(selectAllHarvest);
  private sessions    = this.store.selectSignal(selectAllTreatmentSessions);
  private beehives    = this.store.selectSignal(selectAllBeehives);
  private apiaries    = this.store.selectSignal(selectAllApiaries);

  /** The legend, which is also the filter: an unticked kind is off the calendar. */
  readonly kinds = CALENDAR_KINDS.map(k => ({ ...k, ground: chipBackground(k.color), bar: chipBar(k.color) }));
  readonly shown = signal<ReadonlySet<CalendarKind>>(new Set(CALENDAR_KINDS.map(k => k.key)));

  readonly events = computed<CalendarEvent[]>(() => calendarEvents({
    inspections: this.inspections(),
    feedings:    this.feedings(),
    harvests:    this.harvests(),
    sessions:    this.sessions(),
    beehives:    this.beehives(),
    apiaries:    this.apiaries(),
  }, this.shown()));

  ngOnInit(): void {
    this.store.dispatch(InspectionsActions.load());
    this.store.dispatch(FeedingActions.load());
    this.store.dispatch(HarvestActions.load());
    this.store.dispatch(TreatmentSessionsActions.load());
    this.store.dispatch(BeehivesActions.load());
    this.store.dispatch(ApiariesActions.load());
    // The calendar draws from the store and asks the API for nothing of its own, so this is
    // how the admin's activity page knows it was opened. A failure is nobody's news.
    this.request
      .postRequest('user/activity', { page: 'calendar' }, { context: inlineErrors() })
      .subscribe({ error: () => {} });
  }

  toggle(kind: CalendarKind): void {
    const next = new Set(this.shown());
    if (!next.delete(kind)) next.add(kind);
    this.shown.set(next);
  }

  onEventClick(event: CalendarEvent): void {
    const meta = event.meta as CalendarEventMeta;
    const kind = CALENDAR_KINDS.find(k => k.key === meta.kind)!;
    this.router.navigate([kind.path], meta.kind === 'inspection' ? { queryParams: { id: meta.id } } : {});
  }
}
