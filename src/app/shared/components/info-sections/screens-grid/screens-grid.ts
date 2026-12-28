import { Component, input } from '@angular/core';
import { ImageComponent } from '../../ui/image/image';
import { ImageConfig } from '../../ui/image/image.model';

export interface ScreenItem {
  title: string;
  description: string;
  /** A screenshot of the website, drawn in a browser frame. */
  image: ImageConfig;
}

/**
 * Screens of the website, two across on the light ground, each with a title
 * and a sentence; `also` closes the band with the smaller things as a dotted
 * list. Four screens is the designed count.
 * Usage: `<section app-screens-grid [title]="…" [lead]="…" [items]="…" [also]="…"></section>`.
 */
@Component({
  selector: 'section[app-screens-grid]',
  standalone: true,
  imports: [ImageComponent],
  templateUrl: './screens-grid.html',
  host: { class: 'screens-grid band--light' },
})
export class ScreensGridComponent {
  title = input.required<string>();
  lead = input<string>('');
  items = input.required<ScreenItem[]>();
  also = input<string[]>([]);
}
