import { Component, computed, effect, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn } from '@angular/forms';
import { of } from 'rxjs';
import { NgTemplateOutlet } from '@angular/common';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Store } from '@ngrx/store';
import { AuthActions } from '../../../store/auth/auth.actions';
import { User } from '../../../store/auth/auth.state';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { ApiaryService } from '../../../core/services/apiary.service';
import { Apiary } from '../../../core/models/apiary.model';
import { selectCurrentUser, selectPendingUser } from '../../../store/auth/auth.selectors';
import { ApiariesActions } from '../../../store/apiaries/apiaries.actions';
import { selectAllApiaries, selectApiariesLoaded } from '../../../store/apiaries/apiaries.selectors';
import { BeehivesActions } from '../../../store/beehives/beehives.actions';
import { COUNTRIES, Country } from '../../../core/data/countries';
import { environment } from '../../../../environments/environment';
import { AuthCardComponent } from '../../../shared/components/forms/auth-card/auth-card';
import { ButtonComponent } from '../../../shared/components/ui/button/button';
import { InputComponent } from '../../../shared/components/form-fields/input/input.component';
import { SelectComponent } from '../../../shared/components/form-fields/select/select.component';
import { FieldOption } from '../../../core/models/form-fields.model';
import { ToastService } from '../../../shared/components/ui/toast/toast.service';
import { OnboardingService } from '../../../core/services/onboarding.service';
import { markWizardOffered } from '../../../core/onboarding/wizard-redirect';

/**
 * The first apiary, as the wizard sends it: a name, the place in words if
 * given, and exactly one hive, on every plan. One hive fits Free, so the
 * first thing a new account does cannot hit the plan limit. No coordinates:
 * the wizard has no map.
 */
export function firstApiaryPayload(name: string, location: string): Partial<Apiary> {
  return {
    name: name.trim(),
    hivesNumber: 1,
    location: location.trim() || null,
  };
}

/** A name of spaces is not a name. The copy rides on the error, which `<app-form-errors>` prints as it is. */
const apiaryNameRequired: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  String(control.value ?? '').trim() ? null : { required: { message: 'Enter a name for the apiary.' } };

/** The API's column lengths, under the key `<app-form-errors>` has words for. */
const maxLength = (maximumLength: number): ValidatorFn => control =>
  String(control.value ?? '').length > maximumLength ? { maxLength: { maximumLength } } : null;

/**
 * The setup wizard at /auth/complete-profile, reached after a new Google or
 * Apple sign-in that carries no country, by an email sign-up on its first
 * sign-in (the /user guard), and by anyone signed in who opens the address.
 * Step 1 saves the country, and the name too for an account that has none
 * yet: the sign-up form asks for an email and a password alone (brief
 * SIGNUP-FORM-2026-12-28). Step 2 creates the first apiary with one hive. An
 * invited editor, or a team that already has an apiary, gets step 1 alone and
 * no step indicator.
 */
@Component({
  selector: 'app-complete-profile',
  standalone: true,
  imports: [AuthCardComponent, NgTemplateOutlet, ReactiveFormsModule, InputComponent, SelectComponent, ButtonComponent],
  templateUrl: './complete-profile.html',
  styleUrl: './complete-profile.scss',
})
export class CompleteProfileComponent implements OnInit {
  private store         = inject(Store);
  private router        = inject(Router);
  private http          = inject(HttpClient);
  private analytics     = inject(AnalyticsService);
  private apiaryService = inject(ApiaryService);
  private toast         = inject(ToastService);
  private onboarding    = inject(OnboardingService);

  readonly countries: Country[] = COUNTRIES;

  private readonly pendingUser  = this.store.selectSignal(selectPendingUser);
  private readonly currentUser  = this.store.selectSignal(selectCurrentUser);
  private readonly apiaries     = this.store.selectSignal(selectAllApiaries);
  private readonly apiariesLoaded = this.store.selectSignal(selectApiariesLoaded);

  /** A fresh social sign-in is still pending; after step 1, or on a reload, the session is the store's user. */
  readonly user = computed(() => this.pendingUser() ?? this.currentUser());

  readonly isEditor  = computed(() => this.user()?.team?.role === 'editor');
  readonly hasApiary = computed(() => this.apiariesLoaded() && this.apiaries().length > 0);
  /** Step 2 is for an owner whose team has no apiary yet; everyone else sees one step. */
  readonly offersApiaryStep = computed(() => !this.isEditor() && !this.hasApiary());

  readonly step = signal<1 | 2>(1);

  // Step 1
  /** An email sign-up still carries its address as a name: step 1 asks for the real one. */
  readonly asksName = computed(() => this.user()?.needs_name === true);
  readonly countryForm = new FormGroup({
    name:    new FormControl('', { nonNullable: true, validators: [maxLength(55)] }),
    surname: new FormControl('', { nonNullable: true, validators: [maxLength(55)] }),
    country: new FormControl<string | null>(null),
  });
  private readonly typedName = signal('');
  /** Continue takes a country, a name, or both, and sends what was given. */
  readonly canContinue = computed(() => !!this.selectedCountry() || (this.asksName() && !!this.typedName().trim()));
  readonly countryOptions = of<FieldOption[]>(COUNTRIES.map(c => ({ displayValue: c.name, returnValue: c.code })));
  readonly selectedCountry = signal<Country | null>(null);
  readonly loading         = signal(false);
  readonly error           = signal<string | null>(null);

  // Step 2
  readonly apiaryForm = new FormGroup({
    name:     new FormControl('', { nonNullable: true, validators: [apiaryNameRequired, maxLength(55)] }),
    location: new FormControl('', { nonNullable: true, validators: [maxLength(255)] }),
  });
  readonly saving = signal(false);

  private readonly followCountry = this.countryForm.controls.country.valueChanges
    .pipe(takeUntilDestroyed())
    .subscribe(code => this.selectedCountry.set(this.countries.find(c => c.code === code) ?? null));
  private readonly followName = this.countryForm.controls.name.valueChanges
    .pipe(takeUntilDestroyed())
    .subscribe(name => this.typedName.set(name));

  /**
   * A reload on step 2, or a second visit, must not make a second "first
   * apiary": once the store says the team has one, step 2 is over.
   */
  private readonly leaveWhenSetUp = effect(() => {
    if (this.step() === 2 && this.hasApiary() && !this.saving()) {
      this.router.navigate(['/user/dashboard']);
    }
  });

  ngOnInit(): void {
    const user = this.user();
    if (!this.pendingUser() && !this.currentUser()) {
      this.router.navigate(['/auth/login']);
      return;
    }

    this.countryForm.controls.country.setValue(this.countries.find(c => c.name === user?.country)?.code ?? null);
    // Signed in with a country already: the country step is behind them (a reload on step 2).
    if (!this.pendingUser() && user?.country && !this.asksName() && this.offersApiaryStep()) {
      this.step.set(2);
    }

    // The sign-in already set the session cookie, so the team's apiaries can be asked for now.
    if (!this.isEditor()) {
      this.store.dispatch(ApiariesActions.load());
    }
  }

  // ── Step 1: country, and the name where there is none ────

  submit(): void {
    const country = this.selectedCountry();
    if (!this.canContinue() || this.countryForm.invalid || this.loading()) return;
    this.loading.set(true);
    this.error.set(null);

    const { name, surname } = this.countryForm.getRawValue();
    const named = this.asksName() && !!name.trim();
    const changes: Partial<User> = {
      ...(named ? { name: name.trim(), surname: surname.trim(), needs_name: false } : {}),
      ...(country ? { country: country.name } : {}),
    };

    // The sign-in already set the session cookie; it signs this request.
    this.http.put(`${environment.apiUrl}user/profile`, {
      ...(named ? { name: name.trim(), surname: surname.trim() || null } : {}),
      ...(country ? { country: country.name, country_latitude: country.latitude, country_longitude: country.longitude } : {}),
    }).subscribe({
      next: () => {
        this.analytics.event('complete_profile', { skipped: false });
        this.loading.set(false);
        this.signIn(changes);
        if (this.offersApiaryStep()) {
          this.step.set(2);
        } else {
          this.router.navigate(['/user/dashboard']);
        }
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Something went wrong. Please try again.');
      },
    });
  }

  skip(): void {
    this.analytics.event('complete_profile', { skipped: true });
    this.signIn({});
    this.wizardOver();
    this.router.navigate(['/user/dashboard']);
  }

  /**
   * Skipped or finished: the /user guard must not bring the wizard back, in
   * this tab (sessionStorage, at once) or in a later session (the guide's
   * `wizard` key, on the API). After `signIn`, so the request carries the session.
   */
  private wizardOver(): void {
    markWizardOffered();
    this.onboarding.updateProgress({ seen: ['wizard'] }).subscribe({ error: () => {} });
  }

  /** A pending sign-in becomes the session, with what step 1 saved; a session that already exists takes the changes. */
  private signIn(changes: Partial<User>): void {
    const user = this.pendingUser();
    if (user) {
      this.store.dispatch(AuthActions.loginSuccess({ user: { ...user, ...changes } }));
    } else if (Object.keys(changes).length) {
      this.store.dispatch(AuthActions.profileCompleted({ changes }));
    }
  }

  // ── Step 2: the first apiary ─────────────────────────────

  back(): void {
    if (this.saving()) return;
    this.step.set(1);
  }

  skipApiary(): void {
    if (this.saving()) return;
    this.wizardOver();
    this.router.navigate(['/user/dashboard']);
  }

  createApiary(): void {
    if (this.saving()) return;
    if (this.apiaryForm.invalid) {
      this.apiaryForm.markAllAsTouched();
      return;
    }
    if (this.hasApiary()) {
      this.router.navigate(['/user/dashboard']);
      return;
    }

    const { name, location } = this.apiaryForm.getRawValue();
    this.setSaving(true);
    // create_apiary is reported by the analytics interceptor, not here.
    this.apiaryService.createApiary(firstApiaryPayload(name, location)).subscribe({
      next: res => {
        if (res.success) {
          this.store.dispatch(ApiariesActions.reload());
          this.store.dispatch(BeehivesActions.reload());
          this.wizardOver();
          this.toast.success('Apiary created.');
          this.router.navigate(['/user/dashboard']);
        } else {
          this.setSaving(false);
          this.toast.error('Something went wrong. Please try again.');
        }
      },
      // The error interceptor shows the toast; the form stays as it was.
      error: () => this.setSaving(false),
    });
  }

  /** The fields lock with the button while the request is out. */
  private setSaving(saving: boolean): void {
    this.saving.set(saving);
    if (saving) this.apiaryForm.disable({ emitEvent: false });
    else this.apiaryForm.enable({ emitEvent: false });
  }
}
