import { Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { forgetLinkToken, takeLinkToken } from '../../../core/utils/link-token';
import { getFailedPasswordRules, passwordStrengthValidator, PasswordRule } from '../../../shared/components/ui/form/password-rules';
import { AuthCardComponent } from '../../../shared/components/forms/auth-card/auth-card';
import { InputComponent } from '../../../shared/components/form-fields/input/input.component';

const RESET_TOKEN_KEY = 'bhm_reset_token';

@Component({
  selector: 'app-auth-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AuthCardComponent, InputComponent],
  templateUrl: './reset-password.html',
})
export class ResetPasswordComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  token = signal<string | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal(false);

  // When no token: show "request reset" form
  requestForm = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
  });

  // When token present: show "new password" form
  resetForm = this.fb.group({
    password: ['', [Validators.required, passwordStrengthValidator()]],
  });

  get passwordErrors(): PasswordRule[] {
    return getFailedPasswordRules(this.resetForm.controls.password.value);
  }

  ngOnInit(): void {
    // Off the address bar at once; kept for this tab so a reload still has it.
    this.token.set(takeLinkToken(this.route, this.location, RESET_TOKEN_KEY));
  }

  submitRequest(): void {
    if (this.requestForm.invalid) return;
    this.loading.set(true);
    this.error.set(null);

    this.authService.requestPasswordReset(this.requestForm.value.email!).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
      },
      error: () => {
        this.loading.set(false);
        this.error.set('Something went wrong. Please try again.');
      },
    });
  }

  submitReset(): void {
    if (this.resetForm.invalid) return;
    this.loading.set(true);
    this.error.set(null);

    this.authService.resetPassword(this.token()!, this.resetForm.value.password!).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set(true);
        forgetLinkToken(RESET_TOKEN_KEY);
      },
      error: (err) => {
        this.loading.set(false);
        // A link the API refused is not offered again on the next visit.
        forgetLinkToken(RESET_TOKEN_KEY);
        this.error.set(err?.error?.message ?? 'Invalid or expired token.');
      },
    });
  }
}
