import { Location } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { takeLinkToken } from '../../../core/utils/link-token';
import { AnalyticsService } from '../../../core/services/analytics.service';
import { AuthCardComponent } from '../../../shared/components/forms/auth-card/auth-card';

@Component({
  selector: 'app-auth-confirmation',
  standalone: true,
  imports: [RouterLink, AuthCardComponent],
  templateUrl: './confirmation.html',
})
export class ConfirmationComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private location = inject(Location);
  private authService = inject(AuthService);
  private analytics = inject(AnalyticsService);

  state = signal<'loading' | 'success' | 'error'>('loading');

  ngOnInit(): void {
    // Spent right here, so it is taken off the address bar and kept nowhere.
    const token = takeLinkToken(this.route, this.location);

    if (!token) {
      this.state.set('error');
      return;
    }

    this.authService.confirmEmail(token).subscribe({
      next: () => {
        this.state.set('success');
        // The step between sign_up and login that an unconfirmed account never reaches.
        this.analytics.event('email_confirmed');
      },
      error: () => this.state.set('error'),
    });
  }
}
