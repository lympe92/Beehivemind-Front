import { Component, computed, inject, PLATFORM_ID, signal } from '@angular/core';
import { DatePipe, DecimalPipe, isPlatformBrowser } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { inlineErrors } from '../../../../core/interceptors/error.interceptor';
import { ModalService } from '../../../../core/modal/modal.service';
import { guideView } from '../../../../core/onboarding/tutorials';
import { OnboardingSummaryPayload, summaryFromApi } from '../../../../core/services/onboarding.service';
import { RequestService } from '../../../../core/services/request.service';
import { selectIsAtLeastAdmin, selectIsAtLeastModerator } from '../../../../store/employee-auth/employee-auth.selectors';
import { AppErrorComponent } from '../../../../shared/components/ui/app-error/app-error';
import { BarListComponent } from '../../../../shared/components/ui/bar-list/bar-list';
import { CardComponent } from '../../../../shared/components/ui/card/card';
import {
  SuspendUserModalComponent,
  SuspendUserResult,
} from '../../../../shared/components/ui/modal/suspend-user-modal/suspend-user-modal';
import {
  ActivitySource, AdminUser, JourneyStepDetail, UserEvent, appVersion, channelLabel, dayLabel, eventsByDay, journeyCells,
  lastActiveFrom, methodLabel, midSentence, momentLabel, planLabel, plural, recordSourceLabel, sourceLabel,
} from '../user-activity';

interface AppInstall {
  platform: ActivitySource;
  version: string | null;
  build: string | null;
  first_seen_at: string | null;
  last_seen_at: string | null;
  phone: string | null;
  system: string | null;
}

interface ActivityReport {
  recorded_since: string;
  last_active_at: string | null;
  last_active_source: ActivitySource | null;
  /** Of the last 30. */
  days_active: number;
  last_record_at: string | null;
  records_by_source: { source: ActivitySource | null; input: string | null; count: number }[];
  records_by_type: Partial<Record<'inspection' | 'feeding' | 'harvest', number>>;
  journey: { step: number; steps: JourneyStepDetail[] };
  apps: AppInstall[];
  voice: { phrases: number; understood: number; days: number };
  signup: { signup_source: string | null; signup_method: string | null; signup_channel: string | null; signup_page: string | null };
  diagnoses_read: number;
  exports: number;
  onboarding: OnboardingSummaryPayload;
}

interface UserPage {
  user: AdminUser;
  /** Null for anyone below admin. */
  activity: ActivityReport | null;
}

interface Fact {
  label: string;
  value: string;
}

type Shown = '' | 'app' | 'website';

/**
 * One account: where it stopped, what it did, and what may be done about it.
 * A moderator gets the account and its actions; the rest is for admins, and
 * the API decides which of the two this is.
 */
@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [DatePipe, DecimalPipe, RouterLink, AppErrorComponent, BarListComponent, CardComponent],
  templateUrl: './user-detail.html',
  styleUrl: './user-detail.scss',
})
export class UserDetailComponent {
  private request = inject(RequestService);
  private store = inject(Store);
  private modal = inject(ModalService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private pageSub?: Subscription;
  private eventsSub?: Subscription;
  private id = '';

  readonly isAtLeastModerator = this.store.selectSignal(selectIsAtLeastModerator);
  readonly isAtLeastAdmin = this.store.selectSignal(selectIsAtLeastAdmin);

  /** The list this page was opened from, with its filters. */
  readonly list: Record<string, string> = (this.isBrowser && history.state?.list) || {};

  readonly data = signal<UserPage | null>(null);
  readonly loading = signal(true);
  readonly missing = signal(false);
  readonly error = signal<string | null>(null);
  readonly saving = signal(false);

  readonly shown = signal<Shown>('');
  readonly events = signal<UserEvent[]>([]);
  readonly moreEvents = signal(false);
  readonly eventsLoading = signal(false);
  readonly eventsError = signal(false);

  readonly planLabel = planLabel;
  readonly momentLabel = momentLabel;
  readonly midSentence = midSentence;
  readonly lastActiveFrom = lastActiveFrom;

  readonly user = computed(() => this.data()?.user ?? null);
  readonly activity = computed(() => this.data()?.activity ?? null);
  readonly days = computed(() => eventsByDay(this.events()));

  readonly journey = computed(() => {
    const a = this.activity();
    return a ? journeyCells(a.journey.steps, a.journey.step, a.signup) : [];
  });

  /** The log is younger than the 30 days the figure is of, until it is not. */
  readonly daysActiveOf = computed(() => {
    const since = this.activity()?.recorded_since;
    return since && Date.now() - new Date(since).getTime() < 30 * 86_400_000
      ? `since ${midSentence(dayLabel(since, new Date(), 'MMM'))}`
      : 'of the last 30';
  });

  readonly recordBars = computed(() => (this.activity()?.records_by_source ?? [])
    .map((r) => ({ label: recordSourceLabel(r.source, r.input), value: r.count })));

  readonly recordTypes = computed(() => {
    const types = this.activity()?.records_by_type ?? {};
    return ([['inspection', 'inspection'], ['feeding', 'feeding'], ['harvest', 'harvest']] as const)
      .flatMap(([key, word]) => (types[key] ? [plural(types[key], word)] : []))
      .join(' · ');
  });

  readonly fromApp = computed(() => {
    const rows = this.activity()?.records_by_source ?? [];
    const sum = (list: typeof rows) => list.reduce((n, r) => n + r.count, 0);
    const app = sum(rows.filter((r) => r.source === 'iphone' || r.source === 'android'));
    const unknown = sum(rows.filter((r) => !sourceLabel(r.source)));
    const known = sum(rows) - unknown;
    // Saved before the source was kept: they may be from the app too.
    const sub = known === 0
      ? (unknown ? 'Source not known' : '')
      : `${Math.round((app / known) * 100)}% of ${unknown ? 'those with a known source' : 'the records'}`;
    return { count: app, sub };
  });

  readonly appFacts = computed<{ title: string; facts: Fact[] }[]>(() => (this.activity()?.apps ?? []).map((app) => ({
    title: sourceLabel(app.platform),
    facts: [
      { label: 'Phone', value: [app.phone, app.system && `${app.platform === 'iphone' ? 'iOS' : 'Android'} ${app.system}`].filter(Boolean).join(', ') || `${sourceLabel(app.platform)}, model not known` },
      { label: 'App version', value: app.version && app.build ? `${app.version} (${app.build})` : appVersion(app) },
      { label: 'First seen', value: app.first_seen_at ? momentLabel(app.first_seen_at) : 'Not known' },
      { label: 'Last seen', value: app.last_seen_at ? momentLabel(app.last_seen_at) : 'Not known' },
    ],
  })));

  readonly accountFacts = computed<Fact[]>(() => {
    const page = this.data();
    if (!page?.activity) return [];
    const { user, activity: a } = page;
    const { signup_source, signup_method, signup_channel, signup_page } = a.signup;
    // An older account did things the log never saw.
    const since = new Date(user.created_at) < new Date(a.recorded_since) ? `, since ${midSentence(dayLabel(a.recorded_since, new Date(), 'MMM'))}` : '';
    const from = [channelLabel(signup_channel), signup_page && `${signup_page} page`].filter(Boolean).join(', ');
    const how = [sourceLabel(signup_source), signup_method && `with ${methodLabel(signup_method)}`].filter(Boolean).join(', ');

    return [
      { label: 'Signed up on', value: how || 'Not known' },
      { label: 'Came from', value: from || 'Not known' },
      { label: 'Getting started', value: this.guide(user, a.onboarding) },
      { label: `Diagnoses read${since}`, value: String(a.diagnoses_read) },
      { label: `Exports${since}`, value: String(a.exports) },
      { label: 'Team', value: this.team(user) },
    ];
  });

  constructor() {
    this.route.paramMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.id = params.get('id') ?? '';
      this.data.set(null);
      this.load();
    });
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.missing.set(false);

    this.pageSub?.unsubscribe();
    this.pageSub = this.request.getRequest<UserPage>(`admin/users/${this.id}`, { context: inlineErrors(404) }).subscribe({
      next: (res) => {
        this.data.set(res.data);
        this.loading.set(false);
        if (res.data.activity) this.loadEvents();
      },
      error: (e: HttpErrorResponse) => {
        if (e.status === 404) this.missing.set(true);
        else this.error.set('This user did not load.');
        this.loading.set(false);
      },
    });
  }

  /** The newest lines, or with `earlier` the ones under those on screen. */
  loadEvents(earlier = false): void {
    const last = earlier ? this.events().at(-1)?.id : undefined;
    const params = new URLSearchParams();
    if (this.shown()) params.set('source', this.shown());
    if (last) params.set('before', String(last));

    this.eventsLoading.set(true);
    this.eventsError.set(false);
    this.eventsSub?.unsubscribe();
    this.eventsSub = this.request.getRequest<{ events: UserEvent[]; more: boolean }>(`admin/users/${this.id}/activity?${params}`).subscribe({
      next: (res) => {
        this.events.update((shown) => (earlier ? [...shown, ...res.data.events] : res.data.events));
        this.moreEvents.set(res.data.more);
        this.eventsLoading.set(false);
      },
      error: () => {
        this.eventsError.set(true);
        this.eventsLoading.set(false);
      },
    });
  }

  onShownChange(event: Event): void {
    this.shown.set((event.target as HTMLSelectElement).value as Shown);
    this.events.set([]);
    this.moreEvents.set(false);
    this.loadEvents();
  }

  toggleTest(user: AdminUser): void {
    this.save(this.request.patchRequest(`admin/users/${user.id}/test`, { is_test: !user.is_test }));
  }

  confirmEmail(user: AdminUser): void {
    this.save(this.request.postRequest(`admin/users/${user.id}/force-confirm`, {}));
  }

  activate(user: AdminUser): void {
    this.setStatus(user, 'active');
  }

  async suspend(user: AdminUser): Promise<void> {
    const result = await this.modal.open<SuspendUserResult>(SuspendUserModalComponent, {
      type: 'center',
      width: '440px',
      data: { name: `${user.name} ${user.surname}` },
    });
    if (!result) return;
    this.setStatus(user, 'suspended', result.until);
  }

  async ban(user: AdminUser): Promise<void> {
    const confirmed = await this.modal.confirm({
      title: 'Ban this account?',
      message: `${user.name} ${user.surname} is signed out and cannot sign in again until an admin activates the account.`,
      confirmLabel: 'Ban',
      danger: true,
    });
    if (!confirmed) return;
    this.setStatus(user, 'banned');
  }

  /**
   * The sentence that matters is what else is deleted. The API deletes as the
   * account holder would: an owner takes the team with them, an editor goes
   * alone and their records stay.
   */
  async remove(user: AdminUser): Promise<void> {
    const who = `${user.name} ${user.surname} (${user.email})`;
    const members = user.team?.member_count ?? 0;
    const message = user.team?.role === 'editor'
      ? `Permanently delete ${who}. They are an editor in ${user.team.owner_name}'s team: the records they added stay with that team. This cannot be undone.`
      : members > 0
        ? `Permanently delete ${who}. They own a team, so its apiaries, beehives and records go too, and so do the accounts of its ${plural(members, 'team member')}. This cannot be undone.`
        : `Permanently delete ${who}. Their apiaries, beehives and every record they hold go with it. This cannot be undone.`;

    const confirmed = await this.modal.confirm({
      title: 'Delete this account?',
      message,
      confirmLabel: 'Delete account',
      danger: true,
    });
    if (!confirmed) return;
    this.saving.set(true);
    this.request.deleteRequest(`admin/users/${user.id}`).subscribe({
      next: () => this.router.navigate(['/admin/users'], { queryParams: this.list }),
      error: () => this.saving.set(false),
    });
  }

  private setStatus(user: AdminUser, status: string, until: string | null = null): void {
    this.save(this.request.patchRequest(
      `admin/users/${user.id}/status`,
      status === 'suspended' ? { status, suspended_until: until } : { status },
    ));
  }

  /** The page stays on screen while it reloads, so nothing jumps. */
  private save(change: ReturnType<RequestService['patchRequest']>): void {
    this.saving.set(true);
    change.subscribe({
      next: () => {
        this.saving.set(false);
        this.load();
      },
      error: () => this.saving.set(false),
    });
  }

  private guide(user: AdminUser, payload: OnboardingSummaryPayload): string {
    const summary = summaryFromApi(payload);
    if (!summary) return 'Not known';
    const { doneCount, total } = guideView(summary, { isEditor: user.team?.role === 'editor', assistant: false });
    const progress = `${doneCount} of ${total} tutorials`;
    return payload.onboarding === 'dismissed' ? `Closed, ${progress}` : progress;
  }

  private team(user: AdminUser): string {
    if (user.team?.role === 'editor') return `Editor in ${user.team.owner_name}'s team`;
    return user.team?.member_count ? plural(user.team.member_count + 1, 'person', 'people') : 'On their own';
  }
}
