import { Component, input } from '@angular/core';
import { StoreLink } from '../../cta-sections/application-download/application-download.model';

/**
 * The two store badges as links, for a band that has other things in it too
 * (a hero's actions, the closing banner). The vendors' artwork, never
 * restyled. `data-store` is what `AnalyticsService.trackClicks()` reports as
 * `app_store_click`. Build the links with `storeBadges(placement)`.
 */
@Component({
  selector: 'app-store-badges',
  standalone: true,
  templateUrl: './store-badges.html',
  host: { class: 'store-badges' },
})
export class StoreBadgesComponent {
  links = input.required<StoreLink[]>();
}
