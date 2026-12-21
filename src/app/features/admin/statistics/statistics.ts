import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe, formatDate, NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Params, Router, RouterLink } from '@angular/router';
import { ApexOptions } from 'ngx-apexcharts';
import { Subscription } from 'rxjs';
import { ChartBuilderService } from '../../../core/services/chart-builder.service';
import { RequestService } from '../../../core/services/request.service';
import { ApexChartComponent } from '../../../shared/components/ui/apex-chart/apex-chart';
import { AppErrorComponent } from '../../../shared/components/ui/app-error/app-error';
import { BarItem, BarListComponent } from '../../../shared/components/ui/bar-list/bar-list';
import { CardComponent } from '../../../shared/components/ui/card/card';
import {
  FEATURES, JOURNEY, JourneyStep, PERIODS, SIGNUP_CHANNELS, SIGNUP_METHODS, countryLabel, monthLabel, planLabel, plural,
  recordSourceLabel, sourceLabel,
} from '../user-management/user-activity';

interface PerPlatform {
  total: number;
  iphone: number;
  android: number;
}

interface Count {
  key: string;
  count: number;
}

export interface Statistics {
  /** Nothing before this day was written down. */
  recorded_since: string;
  users: { total: number; new: number; new_before: number };
  /** `before` is null while the period before is older than the log. */
  active: { now: number; before: number | null };
  app: { signed_in: PerPlatform; active: PerPlatform; sent: PerPlatform };
  records: {
    total: number;
    by_source: { source: string | null; input: string | null; count: number }[];
    by_type: Partial<Record<'inspection' | 'feeding' | 'harvest', number>>;
  };
  active_months: { date: string; full: boolean; app: number; both: number; website: number; unknown: number }[];
  journey: Record<JourneyStep, number>;
  returning: { month: string; people: number; after: Record<'7' | '30' | '90', { state: 'counted' | 'too_early' | 'not_recorded'; count: number | null }> }[];
  channels: { key: string; signed_up: number; first_record: number }[];
  features: Count[];
  methods: Count[];
  countries: Count[];
  plans: Count[];
  trial: number;
  all_countries: string[];
}

/** Under this many people one person moves a percentage by five points or more, so only counts show. */
const PERCENT_FROM = 20;
const COUNTRIES_SHOWN = 5;

export function percent(part: number, whole: number): string | undefined {
  return whole >= PERCENT_FROM ? `${Math.round((part / whole) * 100)}%` : undefined;
}

/** The step before which the most people were lost, and how many; null when nobody was. */
export function biggestLoss(journey: Record<JourneyStep, number>): { step: JourneyStep; label: string; lost: number } | null {
  let worst: { step: JourneyStep; label: string; lost: number } | null = null;
  JOURNEY.forEach(({ key, label }, i) => {
    const lost = i === 0 ? 0 : journey[JOURNEY[i - 1].key] - journey[key];
    if (lost > (worst?.lost ?? 0)) worst = { step: key, label, lost };
  });
  return worst;
}

/**
 * Everyone together, where a user's page is one person. Period, country and
 * plan are in the URL. A figure about people is a link to the Users list with
 * exactly those people in it: both ask the API for the same named segment.
 */
@Component({
  selector: 'app-statistics',
  standalone: true,
  imports: [
    DatePipe, DecimalPipe, NgTemplateOutlet, RouterLink, ApexChartComponent, AppErrorComponent, BarListComponent, CardComponent,
  ],
  templateUrl: './statistics.html',
  styleUrl: './statistics.scss',
})
export class StatisticsComponent {
  private request = inject(RequestService);
  private charts = inject(ChartBuilderService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private sub?: Subscription;

  readonly periods = PERIODS;
  readonly plans = ['free', 'pro', 'pro_unlimited', 'enterprise'];
  readonly returns = ['7', '30', '90'] as const;
  readonly planLabel = planLabel;
  readonly monthLabel = monthLabel;
  readonly countryLabel = countryLabel;
  readonly channelLabel = (key: string) => SIGNUP_CHANNELS[key] ?? key;

  readonly days = signal(30);
  readonly country = signal('');
  readonly plan = signal('');

  readonly data = signal<Statistics | null>(null);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  readonly period = computed(() => (PERIODS.find((p) => p.days === this.days()) ?? PERIODS[1]).label.toLowerCase());
  readonly periodBefore = computed(() => this.period().replace('last ', 'in the ') + ' before');

  /** The choice stays in the list even when nobody from there is left. */
  readonly countryOptions = computed(() => {
    const all = this.data()?.all_countries ?? [];
    const chosen = this.country();
    return chosen && !all.includes(chosen) ? [chosen, ...all] : all;
  });

  readonly recordsFromApp = computed(() => {
    const rows = (this.data()?.records.by_source ?? []).filter((r) => sourceLabel(r.source));
    const sum = (list: typeof rows) => list.reduce((n, r) => n + r.count, 0);
    const known = sum(rows);
    return known ? `${Math.round((sum(rows.filter((r) => r.source !== 'website')) / known) * 100)}% from the app` : '';
  });

  readonly recordBars = computed<BarItem[]>(() => (this.data()?.records.by_source ?? [])
    .map((r) => ({ label: recordSourceLabel(r.source, r.input), value: r.count })));

  readonly recordTypes = computed(() => {
    const types = this.data()?.records.by_type ?? {};
    return (['inspection', 'feeding', 'harvest'] as const).flatMap((t) => (types[t] ? [plural(types[t], t)] : [])).join(' · ');
  });

  readonly loss = computed(() => {
    const d = this.data();
    return d ? biggestLoss(d.journey) : null;
  });

  readonly journeyBars = computed<BarItem[]>(() => {
    const d = this.data();
    if (!d) return [];
    return JOURNEY.map(({ key, label }) => ({
      label,
      value: d.journey[key],
      share: percent(d.journey[key], d.journey.signed_up),
      accent: this.loss()?.step === key,
      queryParams: this.people(`new.${key}`),
    }));
  });

  readonly featureBars = computed<BarItem[]>(() => [...(this.data()?.features ?? [])]
    .sort((a, b) => b.count - a.count)
    .map((f) => ({ label: FEATURES[f.key] ?? f.key, value: f.count, queryParams: this.people(`used.${f.key}`) })));

  readonly methodBars = computed<BarItem[]>(() => (this.data()?.methods ?? [])
    .filter((m) => m.count)
    .sort((a, b) => b.count - a.count)
    .map((m) => ({ label: SIGNUP_METHODS[m.key] ?? m.key, value: m.count, queryParams: this.people(`method.${m.key}`) })));

  readonly countryBars = computed<BarItem[]>(() => {
    const all = this.data()?.countries ?? [];
    const rest = all.slice(COUNTRIES_SHOWN).reduce((n, c) => n + c.count, 0);
    return [
      ...all.slice(0, COUNTRIES_SHOWN).map((c) => ({ label: countryLabel(c.key), value: c.count, queryParams: { ...this.people(), country: c.key } })),
      ...(rest ? [{ label: 'Other countries', value: rest }] : []),
    ];
  });

  readonly channels = computed(() => (this.data()?.channels ?? []).filter((c) => c.signed_up));

  readonly appRows = computed(() => {
    const app = this.data()?.app;
    return app
      ? [
          { label: 'Signed in, all time', segment: 'app', ...app.signed_in },
          { label: `Used it, ${this.period()}`, segment: 'app_active', ...app.active },
          { label: `Sent a record from it, ${this.period()}`, segment: 'app_sent', ...app.sent },
        ]
      : [];
  });

  /** True until a full 30 days lie behind the newest column. */
  readonly chartFilling = computed(() => this.data()?.active_months.some((m) => !m.full) ?? false);

  readonly chart = computed<ApexOptions | null>(() => {
    const months = this.data()?.active_months ?? [];
    const top = Math.max(0, ...months.map((m) => m.app + m.both + m.website + m.unknown));
    if (!top) return null;

    const series = [
      { name: 'App only', data: months.map((m) => m.app) },
      { name: 'App and website', data: months.map((m) => m.both) },
      { name: 'Website only', data: months.map((m) => m.website) },
      ...(months.some((m) => m.unknown) ? [{ name: 'Not known', data: months.map((m) => m.unknown) }] : []),
    ];
    const categories = months.map((m) => formatDate(m.date, 'd MMM', 'en-US'));

    return this.charts.bar({ series, categories }, {
      chart: { type: 'bar', stacked: true },
      // One lonely column would otherwise be as wide as six.
      plotOptions: { bar: { columnWidth: `${Math.min(55, months.length * 9)}%`, borderRadius: 2 } },
      // People come whole.
      yaxis: top <= 5 ? { min: 0, max: 5, tickAmount: 5 } : { min: 0, forceNiceScale: true, decimalsInFloat: 0 },
    });
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      const days = Number(params.get('days'));
      this.days.set(PERIODS.some((p) => p.days === days) ? days : 30);
      this.country.set(params.get('country') ?? '');
      this.plan.set(params.get('plan') ?? '');
      this.load();
    });
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    const params = new URLSearchParams({ days: String(this.days()) });
    if (this.country()) params.set('country', this.country());
    if (this.plan()) params.set('plan', this.plan());

    this.sub?.unsubscribe();
    this.sub = this.request.getRequest<Statistics>(`admin/statistics?${params}`).subscribe({
      next: (res) => {
        this.data.set(res.data);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('The statistics did not load.');
        this.loading.set(false);
      },
    });
  }

  setFilter(filter: 'days' | 'country' | 'plan', event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.router.navigate([], { relativeTo: this.route, queryParams: { [filter]: value || null }, queryParamsHandling: 'merge' });
  }

  /** The Users list's filters for the people behind a figure, under this page's own. */
  people(segment?: string): Params {
    return {
      ...(segment ? { segment, days: this.days() } : {}),
      ...(this.country() ? { country: this.country() } : {}),
      ...(this.plan() ? { plan: this.plan() } : {}),
    };
  }
}
