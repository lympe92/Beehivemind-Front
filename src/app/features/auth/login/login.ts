import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { isPlatformBrowser } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Store } from '@ngrx/store';
import { AsyncPipe } from '@angular/common';
import { AuthActions } from '../../../store/auth/auth.actions';
import {
  selectAuthError,
  selectAuthLoading,
  selectIsLoggedIn,
  selectRetryAfterMinutes,
} from '../../../store/auth/auth.selectors';
import { environment } from '../../../../environments/environment';
import { destinationAfterSignIn } from '../../../core/utils/return-to';
import { AuthCardComponent } from '../../../shared/components/forms/auth-card/auth-card';
import { AppleSignInButtonComponent } from '../../../shared/components/forms/apple-signin-button/apple-signin-button';
import { InputComponent } from '../../../shared/components/form-fields/input/input.component';

@Component({
  selector: 'app-auth-login',
  standalone: true,
  imports: [ReactiveFormsModule, AsyncPipe, RouterLink, AuthCardComponent, InputComponent, AppleSignInButtonComponent],
  templateUrl: './login.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent implements OnInit {
  private store = inject(Store);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private platformId = inject(PLATFORM_ID);
  private destroyRef = inject(DestroyRef);

  loading$ = this.store.select(selectAuthLoading);
  error$ = this.store.select(selectAuthError);
  retryAfterMinutes$ = this.store.select(selectRetryAfterMinutes);

  /**
   * Why they are on this screen at all — a removed editor's next request lands
   * here. It is not a form error, so it sits above the form's own and survives
   * a failed sign-in attempt.
   */
  readonly notice = this.route.snapshot.queryParamMap.get('notice') === 'account-removed'
    ? 'Your account no longer exists. It may have been removed by the team owner.'
    : null;

  form: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  ngOnInit(): void {
    this.store
      .select(selectIsLoggedIn)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((loggedIn) => {
        // To where they were going when the guard sent them here, else the dashboard.
        if (loggedIn) this.router.navigateByUrl(destinationAfterSignIn());
      });

    if (isPlatformBrowser(this.platformId)) {
      this.loadGoogleSignIn();
    }
  }

  submit(): void {
    if (this.form.invalid) return;
    const { email, password } = this.form.value;
    this.store.dispatch(AuthActions.login({ email, password }));
  }

  private loadGoogleSignIn(): void {
    if (document.getElementById('gsi-script')) {
      this.initGsi();
      return;
    }
    const script = document.createElement('script');
    script.id = 'gsi-script';
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => this.initGsi();
    document.head.appendChild(script);
  }

  private initGsi(): void {
    const g = (window as unknown as {
      google?: {
        accounts?: {
          id?: {
            initialize(config: {
              client_id: string;
              callback: (response: { credential: string }) => void;
            }): void;
            renderButton(parent: HTMLElement, options: Record<string, unknown>): void;
          };
        };
      };
    }).google;
    if (!g?.accounts?.id) return;

    g.accounts.id.initialize({
      client_id: environment.googleClientId,
      callback: (response: { credential: string }) => {
        this.store.dispatch(AuthActions.loginWithGoogle({ credential: response.credential }));
      },
    });

    const btn = document.getElementById('google-signin-btn');
    if (btn) {
      g.accounts.id.renderButton(btn, {
        theme: 'outline',
        size: 'large',
        width: 340,
        text: 'continue_with',
        shape: 'rectangular',
      });
    }
  }
}
