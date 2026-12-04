import { inject, Injectable } from '@angular/core';
import { Observable, map } from 'rxjs';
import { RequestService } from './request.service';
import { Employee } from '../../store/employee-auth/employee-auth.state';
import { ApiResponse } from '../models/api-response.model';

@Injectable({ providedIn: 'root' })
export class EmployeeAuthService {
  private request = inject(RequestService);

  login(email: string, password: string): Observable<{
    employee?: Employee;
    requires_2fa?: boolean;
    requires_2fa_setup?: boolean;
    twoFactorToken?: string;
  }> {
    return this.request
      .postRequest<{
        employee?: Employee;
        requires_2fa?: boolean;
        requires_2fa_setup?: boolean;
        two_factor_token?: string;
      }>('employee/login', { email, password })
      .pipe(map((res) => ({
        employee: res.data.employee,
        requires_2fa: res.data.requires_2fa,
        requires_2fa_setup: res.data.requires_2fa_setup,
        twoFactorToken: res.data.two_factor_token,
      })));
  }

  getSetup2FA(twoFactorToken: string): Observable<{ secret: string; otpauthUrl: string }> {
    return this.request
      .postRequest<{ secret: string; otpauth_url: string }>('employee/2fa/setup', { two_factor_token: twoFactorToken })
      .pipe(map((res) => ({ secret: res.data.secret, otpauthUrl: res.data.otpauth_url })));
  }

  confirmSetup2FA(twoFactorToken: string, code: string): Observable<{ employee: Employee }> {
    return this.request
      .postRequest<{ token: string; employee: Employee }>('employee/2fa/setup/confirm', { two_factor_token: twoFactorToken, code })
      .pipe(map((res) => ({ employee: res.data.employee })));
  }

  verify2FA(twoFactorToken: string, payload: { code?: string; backup_code?: string }): Observable<{ employee: Employee }> {
    return this.request
      .postRequest<{ token: string; employee: Employee }>('employee/2fa/verify', { two_factor_token: twoFactorToken, ...payload })
      .pipe(map((res) => ({ employee: res.data.employee })));
  }

  changePassword(currentPassword: string, newPassword: string): Observable<ApiResponse<null>> {
    return this.request.putRequest<null>('employee/change-password', {
      current_password: currentPassword,
      new_password: newPassword,
      new_password_confirmation: newPassword,
    });
  }

  logout(): Observable<void> {
    return this.request.postRequest('employee/logout').pipe(map(() => void 0));
  }

  /** A new employee's own password, with the link they were mailed. */
  setPassword(token: string, password: string): Observable<void> {
    return this.request.postRequest('employee/set-password', { token, password }).pipe(map(() => void 0));
  }
}
