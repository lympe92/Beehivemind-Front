import { Component, input } from '@angular/core';
import { ImageComponent } from '../../ui/image/image';
import { ImageConfig } from '../../ui/image/image.model';

export interface FeaturePairItem {
  title: string;
  description: string;
  /** A screen of the phone app, drawn in a small phone frame from 992 up. */
  screen: ImageConfig;
}

/**
 * Two things said side by side, each with a small screen of the app beside
 * its words. Below 992 they stack and the screens go: a picture of a phone on
 * a phone tells nothing the words have not.
 * Usage: `<section app-feature-pair [items]="…"></section>`.
 */
@Component({
  selector: 'section[app-feature-pair]',
  standalone: true,
  imports: [ImageComponent],
  templateUrl: './feature-pair.html',
  host: { class: 'feature-pair' },
})
export class FeaturePairComponent {
  items = input.required<FeaturePairItem[]>();
}
