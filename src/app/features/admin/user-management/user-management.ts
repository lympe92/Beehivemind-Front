import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ApiResponse } from '../../../core/models/api-response.model';
import { RequestService } from '../../../core/services/request.service';
import { selectIsAtLeastAdmin } from '../../../store/employee-auth/employee-auth.selectors';
import { DataTableComponent, ColumnDef } from '../../../shared/components/ui/data-table/data-table';
import { CardComponent } from '../../../shared/components/ui/card/card';
import { AppErrorComponent } from '../../../shared/components/ui/app-error/app-error';
import { CalloutComponent } from '../../../shared/components/ui/callout/callout';
import { JourneyTrackComponent } from './journey-track/journey-track';
import {
  AdminUser, JOURNEY, JourneyStep, UserActivity, appVersion, countryLabel, lastActiveFrom, momentLabel, planLabel, segmentLabel, sourceLabel, teamLine,
} from './user-activity';

/** Counts over every account the filters match, not the page on screen. */
type UsersSummary = Record<JourneyStep | 'total' | 'stopped_before_apiary', number> & {
  app: { users: number; iphone: number; android: number };
};

type UsersResponse = ApiResponse<AdminUser[]> & { hidden_tests: number; summary: UsersSummary | null };

const FILTERS = ['search', 'step', 'app', 'active', 'plan', 'status', 'tests', 'country', 'segment', 'days'] as const;
type Filter = (typeof FILTERS)[number];

/**
 * Every account and how far it got. The filters live in the URL, so a list can
 * be linked to and Back returns to it. What an account did is for admins: the
 * API sends a moderator the accounts alone, and the page shows no more.
 */
@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, DataTableComponent, CardComponent, AppErrorComponent, CalloutComponent, JourneyTrackComponent],
  templateUrl: './user-management.html',
  styleUrl: './user-management.scss',
})
export class UserManagementComponent {
  private request = inject(RequestService);
  private store = inject(Store);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private sub?: Subscription;

  readonly isAtLeastAdmin = this.store.selectSignal(selectIsAtLeastAdmin);

  readonly users = signal<AdminUser[]>([]);
  readonly summary = signal<UsersSummary | null>(null);
  readonly hiddenTests = signal(0);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly total = signal(0);
  readonly totalPages = signal(1);
  readonly page = signal(1);
  readonly filters = signal<Partial<Record<Filter, string>>>({});

  readonly pagination = computed(() => ({ page: this.page(), totalPages: this.totalPages(), total: this.total() }));

  /** What the figure in Statistics that opened this list was counting. */
  readonly fromStatistics = computed(() => {
    const { segment, days, country } = this.filters();
    return [segment && segmentLabel(segment, Number(days) || 30), country && `Country: ${countryLabel(country)}`].filter(Boolean).join('. ');
  });

  readonly steps = JOURNEY;
  readonly teamLine = teamLine;
  readonly planLabel = planLabel;
  readonly momentLabel = momentLabel;
  readonly lastActiveFrom = lastActiveFrom;

  readonly columns = computed<ColumnDef[]>(() => this.isAtLeastAdmin()
    ? [
        { key: 'name', label: 'Name' },
        { key: 'journey', label: 'Journey' },
        { key: 'last_active', label: 'Last active' },
        { key: 'app', label: 'App' },
        { key: 'hives', label: 'Hives' },
        { key: 'records', label: 'Records' },
        { key: 'created_at', label: 'Joined' },
        { key: 'plan', label: 'Plan' },
      ]
    : [
        { key: 'name', label: 'Name' },
        { key: 'email_verified', label: 'Confirmed' },
        { key: 'created_at', label: 'Joined' },
        { key: 'plan', label: 'Plan' },
      ]);

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.filters.set(Object.fromEntries(FILTERS.flatMap((f) => (params.get(f) ? [[f, params.get(f)!]] : []))));
      this.page.set(Math.max(1, Number(params.get('page')) || 1));
      this.load();
    });
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const params = new URLSearchParams({ ...this.filters(), page: String(this.page()) });

    // The answer to an earlier filter must not land on top of this one.
    this.sub?.unsubscribe();
    this.sub = this.request.getRequest<AdminUser[]>(`admin/users?${params}`).subscribe({
      next: (res) => {
        const answer = res as UsersResponse;
        this.users.set(answer.data);
        this.summary.set(answer.summary ?? null);
        this.hiddenTests.set(answer.hidden_tests ?? 0);
        this.total.set(answer.meta?.total ?? 0);
        this.totalPages.set(answer.meta?.total_pages ?? 1);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('The user list did not load.');
        this.loading.set(false);
      },
    });
  }

  setFilter(filter: Filter, event: Event): void {
    const value = (event.target as HTMLInputElement | HTMLSelectElement).value.trim();
    this.navigate({ [filter]: value || null, page: null });
  }

  showEveryone(): void {
    this.navigate({ segment: null, days: null, country: null, page: null });
  }

  goToPage(page: number): void {
    this.navigate({ page: page > 1 ? page : null });
  }

  /** The user's page takes the filters along, so its way back is this same list. */
  open(user: AdminUser): void {
    this.router.navigate(['/admin/users', user.id], { state: this.listState() });
  }

  listState(): { list: Record<string, string> } {
    return { list: { ...this.route.snapshot.queryParams } };
  }

  appNames(activity: UserActivity): string {
    return activity.apps.map((a) => sourceLabel(a.platform)).join(', ');
  }

  appDetail(activity: UserActivity): string {
    return appVersion(activity.apps[0]);
  }

  private navigate(queryParams: Record<string, string | number | null>): void {
    this.router.navigate([], { relativeTo: this.route, queryParams, queryParamsHandling: 'merge' });
  }
}
