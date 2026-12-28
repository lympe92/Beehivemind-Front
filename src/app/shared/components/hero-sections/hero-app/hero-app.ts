import { Component, input } from '@angular/core';
import { LinkButtonComponent } from '../../ui/link-button/link-button';
import { ImageComponent } from '../../ui/image/image';
import { StoreBadgesComponent } from '../../ui/store-badges/store-badges';
import { ImageConfig } from '../../ui/image/image.model';
import { CtaLink } from '../../ui/link-button/link-button.model';
import { StoreLink } from '../../cta-sections/application-download/application-download.model';

/**
 * The opener of the page about the phone app (brief APP-PAGE-REDESIGN-2026-12-27):
 * the store badges are the first action, a screen of the app is the artwork,
 * and what the beekeeper says to it sits beside the screen. Below lg the
 * screen follows the copy, so the badges are on the first screen of a phone.
 * Usage: `<section app-hero-app …></section>`.
 */
@Component({
  selector: 'section[app-hero-app]',
  standalone: true,
  imports: [LinkButtonComponent, ImageComponent, StoreBadgesComponent],
  templateUrl: './hero-app.html',
  host: { class: 'container hero hero-app' },
})
export class HeroAppComponent {
  title = input.required<string>();
  subtitle = input.required<string>();
  storeLinks = input.required<StoreLink[]>();
  cta = input.required<CtaLink>();
  proof = input<string[]>([]);
  /** What is said to the app, quoted beside its screen. */
  said = input.required<string>();
  screen = input.required<ImageConfig>();
  art = input.required<ImageConfig>();
}
