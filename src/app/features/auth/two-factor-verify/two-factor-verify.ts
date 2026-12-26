import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { AsyncPipe } from '@angular/common';
import { AuthActions } from '../../../store/auth/auth.actions';
import {
  selectAuthError,
  selectAuthLoading,
  selectIsLoggedIn,
  selectTwoFactorToken,
} from '../../../store/auth/auth.selectors';
import { take } from 'rxjs';
import { AuthCardComponent } from '../../../shared/components/forms/auth-card/auth-card';
import { destinationAfterSignIn } from '../../../core/utils/return-to';

@Component({
  selector: 'app-two-factor-verify',
  standalone: true,
  imports: [FormsModule, AsyncPipe, AuthCardComponent],
  templateUrl: './two-factor-verify.html',
})
export class TwoFactorVerifyComponent implements OnInit {
  private store = inject(Store);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  loading$ = this.store.select(selectAuthLoading);
  error$ = this.store.select(selectAuthError);

  code = '';
  backupCode = '';
  useBackup = false;

  private twoFactorToken: string | null = null;

  ngOnInit(): void {
    this.store.select(selectTwoFactorToken).pipe(take(1)).subscribe((token) => {
      if (!token) {
        this.router.navigate(['/auth/login']);
        return;
      }
      this.twoFactorToken = token;
    });

    // The code was right: on to where they were going, else the dashboard.
    // The sign-in form that used to do this is gone by the time the code is asked for.
    this.store
      .select(selectIsLoggedIn)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((loggedIn) => {
        if (loggedIn) this.router.navigateByUrl(destinationAfterSignIn());
      });
  }

  submit(): void {
    if (!this.twoFactorToken) return;

    if (this.useBackup) {
      if (!this.backupCode.trim()) return;
      this.store.dispatch(AuthActions.verify2FABackup({
        twoFactorToken: this.twoFactorToken,
        backupCode: this.backupCode.trim(),
      }));
    } else {
      if (this.code.length !== 6) return;
      this.store.dispatch(AuthActions.verify2FA({
        twoFactorToken: this.twoFactorToken,
        code: this.code,
      }));
    }
  }

  toggleBackup(): void {
    this.useBackup = !this.useBackup;
    this.code = '';
    this.backupCode = '';
  }

  backToLogin(): void {
    this.router.navigate(['/auth/login']);
  }
}
