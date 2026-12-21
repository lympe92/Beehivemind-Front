import { Component, computed, inject, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { CalendarComponent } from '../../../shared/components/ui/calendar/calendar';
import { CalendarEvent } from '../../../shared/components/ui/calendar/calendar.model';
import { InspectionsActions } from '../../../store/inspections/inspections.actions';
import { selectAllInspections } from '../../../store/inspections/inspections.selectors';
import { BeehivesActions } from '../../../store/beehives/beehives.actions';
import { selectAllBeehives } from '../../../store/beehives/beehives.selectors';
import { beehiveLabel } from '../../../core/models/beehive.model';
import { inlineErrors } from '../../../core/interceptors/error.interceptor';
import { RequestService } from '../../../core/services/request.service';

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
  private beehives    = this.store.selectSignal(selectAllBeehives);

  events = computed<CalendarEvent[]>(() => {
    const beehiveMap = new Map(this.beehives().map(b => [b.id, b]));

    return this.inspections().map(i => {
      const beehive = beehiveMap.get(i.beehiveId);
      return {
        id:    i.id,
        title: beehive ? beehiveLabel(beehive) : 'Beehive',
        date:  i.date,
        color: 'blue',
        meta:  { type: 'inspection', id: i.id },
      } satisfies CalendarEvent;
    });
  });

  ngOnInit(): void {
    this.store.dispatch(InspectionsActions.load());
    this.store.dispatch(BeehivesActions.load());
    // The calendar draws from the store and asks the API for nothing, so this is
    // how the admin's activity page knows it was opened. A failure is nobody's news.
    this.request
      .postRequest('user/activity', { page: 'calendar' }, { context: inlineErrors() })
      .subscribe({ error: () => {} });
  }

  onEventClick(event: CalendarEvent): void {
    this.router.navigate(['/user/inspections'], { queryParams: { id: event.id } });
  }
}
