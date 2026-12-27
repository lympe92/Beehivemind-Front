import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BillingService } from './billing.service';
import { launchOfferOpen } from '../data/plans';

/**
 * Whether the launch offer is running, for the public pages that say so: the
 * top bar, the plans band on / and /pricing, and the sign-up form.
 *
 * It starts from the date alone (`LAUNCH_OFFER.endsAt`), which the prerender
 * and the browser agree on, and is then corrected once by the API's own
 * answer: the API is what gives the offer, so with the offer switched off
 * there, or while everything is free for everyone, the pages stop promising
 * it. A failed request leaves the date's answer.
 */
@Injectable({ providedIn: 'root' })
export class LaunchOfferService {
  private billing = inject(BillingService);
  private isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private asked = false;

  readonly open = signal(launchOfferOpen());

  /** Ask the API, once per visit. Safe to call from every page that shows the offer. */
  check(): void {
    if (!this.isBrowser || this.asked) return;
    this.asked = true;
    this.billing.plans().subscribe({
      next: plans => this.open.set(plans.offer !== null),
      error: () => {},
    });
  }
}
