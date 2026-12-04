import { Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { EmployeeAuthService } from '../../../core/services/employee-auth.service';
import { forgetLinkToken, takeLinkToken } from '../../../core/utils/link-token';
import { getFailedPasswordRules, passwordStrengthValidator, PasswordRule } from '../../../shared/components/ui/form/password-rules';
import { AuthCardComponent } from '../../../shared/components/forms/auth-card/auth-card';
import { InputComponent } from '../../../shared/components/form-fields/input/input.component';

const SETUP_TOKEN_KEY = 'bhm_employee_setup_token';
const MIN_LENGTH = 10;

/**
 * Where a new employee's mailed link lands: they choose their own password, so
 * the admin who created the account never knows it. Two-factor setup follows
 * on the first login, as for every employee.
 */
@Component({
  selector: 'app-admin-set-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AuthCardComponent, InputComponent],
  templateUrl: './set-password.html',
})
export class AdminSetPasswordComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private employeeAuth = inject(EmployeeAuthService);
  private fb = inject(FormBuilder);

  readonly minLength = MIN_LENGTH;

  token = signal<string | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

  form = this.fb.group({
    password: ['', [Validators.required, Validators.minLength(MIN_LENGTH), passwordStrengthValidator()]],
  });

  get passwordErrors(): PasswordRule[] {
    return getFailedPasswordRules(this.form.controls.password.value);
  }

  get tooShort(): boolean {
    return (this.form.controls.password.value ?? '').length < MIN_LENGTH;
  }

  ngOnInit(): void {
    // Off the address bar at once; kept for this tab so a reload still has it.
    this.token.set(takeLinkToken(this.route, this.location, SETUP_TOKEN_KEY));
  }

  submit(): void {
    const token = this.token();
    if (!token || this.form.invalid || this.loading()) return;
    this.loading.set(true);
    this.error.set(null);

    this.employeeAuth.setPassword(token, this.form.value.password!).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        forgetLinkToken(SETUP_TOKEN_KEY);
      },
      error: (err) => {
        this.loading.set(false);
        // A link the API refused is not offered again on the next visit.
        if (err?.status === 400) forgetLinkToken(SETUP_TOKEN_KEY);
        this.error.set(err?.error?.message ?? 'Invalid or expired link.');
      },
    });
  }
}
