import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, exhaustMap, map, of, switchMap, tap } from 'rxjs';
import { EmployeeAuthService } from '../../core/services/employee-auth.service';
import { EmployeeAuthActions } from './employee-auth.actions';

@Injectable()
export class EmployeeAuthEffects {
  private actions$ = inject(Actions);
  private employeeAuthService = inject(EmployeeAuthService);
  private router = inject(Router);

  login$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeAuthActions.login),
      exhaustMap(({ email, password }) =>
        this.employeeAuthService.login(email, password).pipe(
          map((res) => {
            if (res.requires_2fa_setup) {
              return EmployeeAuthActions.loginRequires2FASetup({ twoFactorToken: res.twoFactorToken! });
            }
            if (res.requires_2fa) {
              return EmployeeAuthActions.loginRequires2FA({ twoFactorToken: res.twoFactorToken! });
            }
            return EmployeeAuthActions.loginSuccess({ employee: res.employee!, token: res.token! });
          }),
          catchError((error) =>
            of(EmployeeAuthActions.loginFailure({ error: error?.error?.message ?? 'Login failed' })),
          ),
        ),
      ),
    ),
  );

  logout$ = createEffect(() =>
    this.actions$.pipe(
      ofType(EmployeeAuthActions.logout),
      // The cookie is HttpOnly: only the API can clear it and revoke the token.
      // A failed call still signs the panel out on this side.
      switchMap(() =>
        this.employeeAuthService.logout().pipe(
          map(() => EmployeeAuthActions.logoutSuccess()),
          catchError(() => of(EmployeeAuthActions.logoutSuccess())),
        ),
      ),
    ),
  );

  // The login screen sends a signed-in employee back to the dashboard, so it is
  // opened only once the store has let go of the session.
  logoutSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(EmployeeAuthActions.logoutSuccess),
        tap(() => this.router.navigate(['/admin/login'])),
      ),
    { dispatch: false },
  );
}