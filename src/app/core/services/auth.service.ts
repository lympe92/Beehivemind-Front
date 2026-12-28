import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { ConsentService } from './consent.service';
import { RequestService } from './request.service';
import { SignupOrigin, signupOrigin } from '../utils/signup-origin';
import { User } from '../../store/auth/auth.state';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private request = inject(RequestService);
  private consent = inject(ConsentService);

  login(email: string, password: string): Observable<{
    user?: User;
    requires_2fa?: boolean; twoFactorToken?: string;
  }> {
    return this.request
      .postRequest<{ token?: string; user?: User; requires_2fa?: boolean; two_factor_token?: string }>('user/login', { email, password })
      .pipe(map((res) => ({
        user: res.data.user,
        requires_2fa: res.data.requires_2fa,
        twoFactorToken: res.data.two_factor_token,
      })));
  }

  verify2FA(twoFactorToken: string, payload: { code?: string; backup_code?: string }): Observable<{ user: User }> {
    return this.request
      .postRequest<{ token: string; user: User }>('user/2fa/verify', { two_factor_token: twoFactorToken, ...payload })
      .pipe(map((res) => ({ user: res.data.user })));
  }

  register(data: {
    name?: string;
    surname?: string;
    email: string;
    password: string;
    country?: string | null;
    country_latitude?: number | null;
    country_longitude?: number | null;
  }): Observable<void> {
    return this.request.postRequest('user/register', { ...data, ...this.origin() }).pipe(map(() => void 0));
  }

  confirmEmail(token: string): Observable<void> {
    return this.request.postRequest('user/confirm-email', { token }).pipe(map(() => void 0));
  }

  resendConfirmation(email: string): Observable<void> {
    return this.request.postRequest('user/resend-confirmation', { email }).pipe(map(() => void 0));
  }

  requestPasswordReset(email: string): Observable<void> {
    return this.request
      .postRequest('user/request-password-reset', { email })
      .pipe(map(() => void 0));
  }

  resetPassword(token: string, password: string): Observable<void> {
    return this.request
      .postRequest('user/reset-password', { token, password })
      .pipe(map(() => void 0));
  }

  /** With `inviteToken`, Google on `/auth/invite`: only the invited address is accepted. */
  loginWithGoogle(credential: string, inviteToken?: string): Observable<{
    user?: User;
    requires_2fa?: boolean; twoFactorToken?: string;
    /** True when this credential created the account — a sign-up, not a sign-in. */
    isNewUser?: boolean;
  }> {
    return this.request
      .postRequest<{ token?: string; user?: User; requires_2fa?: boolean; two_factor_token?: string; is_new_user?: boolean }>(
        'user/auth/google',
        inviteToken ? { credential, invite_token: inviteToken } : { credential, ...this.origin() },
      )
      .pipe(map((res) => ({
        user: res.data.user,
        requires_2fa: res.data.requires_2fa,
        twoFactorToken: res.data.two_factor_token,
        isNewUser: res.data.is_new_user,
      })));
  }

  /** Sign in with Apple: the identity token, and the name Apple hands over on the first sign-in only. */
  loginWithApple(credential: string, givenName: string, familyName: string): Observable<{
    user?: User;
    requires_2fa?: boolean; twoFactorToken?: string;
    isNewUser?: boolean;
  }> {
    return this.request
      .postRequest<{ token?: string; user?: User; requires_2fa?: boolean; two_factor_token?: string; is_new_user?: boolean }>(
        'user/auth/apple',
        { credential, given_name: givenName, family_name: familyName, ...this.origin() },
      )
      .pipe(map((res) => ({
        user: res.data.user,
        requires_2fa: res.data.requires_2fa,
        twoFactorToken: res.data.two_factor_token,
        isNewUser: res.data.is_new_user,
      })));
  }

  logout(): Observable<void> {
    return this.request.postRequest('user/logout').pipe(map(() => void 0));
  }

  /** Where the visit began, for a new account. The API ignores it for one that exists. */
  private origin(): Partial<SignupOrigin> {
    return signupOrigin(this.consent.analyticsAllowed());
  }
}
