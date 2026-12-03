import { HttpContext, HttpContextToken, HttpErrorResponse, HttpInterceptorFn, HttpRequest } from '@angular/common/http';
import { inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ToastService } from '../../shared/components/ui/toast/toast.service';
import { AuthActions } from '../../store/auth/auth.actions';
import { EmployeeAuthActions } from '../../store/employee-auth/employee-auth.actions';

/**
 * Auth endpoints where a 401 is an expected "invalid credentials" response that
 * the component surfaces itself — not a session expiry.
 */
const AUTH_PATHS = [
  'user/login',
  'user/register',
  'user/auth/google',
  'user/2fa',
  'user/confirm-email',
  'user/resend-confirmation',
  'user/request-password-reset',
  'user/reset-password',
  // Deleting the account answers a wrong password with 401; the card says so.
  'user/account',
  // `/auth/invite` renders every state of its token itself.
  'team/invite/',
  // Signing out of a session that is already dead answers 401. Handled here,
  // that 401 dispatched another logout, which posted again and got another 401:
  // a loop of requests and "session expired" toasts, each round navigating to
  // /auth/login — which is how it pulled a visitor off the invite page.
  'user/logout',
  'employee/login',
  'employee/2fa',
  // Same loop as user/logout: a dead session answers 401 to its own sign-out.
  'employee/logout',
];

/**
 * Public reads whose failure the page itself renders. A blog slug that does not
 * exist is a 404 *page*, not a notification floating over one — and on the
 * server render there is nobody to read a toast anyway.
 */
const SILENT_PATHS = ['blog/posts', 'blog/categories', 'contact'];

/**
 * For one request whose failure the caller shows in place — the invite dialog
 * turns every refusal into a field error, and a toast on top of it would say
 * the same thing twice. Given statuses, only those are left to the caller —
 * the beehive edit row shows a 422 (number taken) under its field, while a 401
 * still signs the user out here.
 */
const INLINE_ERRORS = new HttpContextToken<boolean | readonly number[]>(() => false);

export function inlineErrors(...statuses: number[]): HttpContext {
  return new HttpContext().set(INLINE_ERRORS, statuses.length ? statuses : true);
}

function isInline(req: HttpRequest<unknown>, status: number): boolean {
  const inline = req.context.get(INLINE_ERRORS);
  return inline === true || (Array.isArray(inline) && inline.includes(status));
}

/**
 * Single source of truth for HTTP-error toasts. Components no longer toast on
 * HTTP failures — they rely on this interceptor, which surfaces:
 *  - 401 → the session expired, so sign the user out. When the API says the
 *          account itself is gone (an editor removed by the team owner), the
 *          login screen says that instead.
 *  - 0   → the server is unreachable (network/CORS).
 *  - else → the server's `message`, falling back to a generic notice.
 * Auth flows (login, register, 2FA) are skipped — they display their own errors
 * inline. The error is always re-thrown so component flows (loading flags,
 * NgRx failure actions, etc.) keep working.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) return next(req);

  const toast = inject(ToastService);
  const store = inject(Store);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (AUTH_PATHS.some((p) => req.url.includes(p))) {
        return throwError(() => error);
      }

      if (SILENT_PATHS.some((p) => req.url.includes(p)) || isInline(req, error.status)) {
        return throwError(() => error);
      }

      if (error.status === 401) {
        const isEmployee = req.url.includes('/api/admin') || req.url.includes('/api/employee');
        const body = error.error as { code?: string } | null;

        if (!isEmployee && body?.code === 'account_removed') {
          store.dispatch(AuthActions.accountRemoved());
        } else {
          toast.error('Your session has expired. Please sign in again.');
          store.dispatch(isEmployee ? EmployeeAuthActions.logout() : AuthActions.logout());
        }
      } else if (error.status === 0) {
        toast.error('Unable to reach the server. Please check your connection.');
      } else {
        const body = error.error as { message?: string } | null;
        toast.error(body?.message ?? 'Something went wrong. Please try again.');
      }

      return throwError(() => error);
    }),
  );
};
