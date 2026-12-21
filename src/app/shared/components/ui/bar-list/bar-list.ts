import { Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { Params, RouterLink } from '@angular/router';

export interface BarItem {
  label: string;
  value: number;
  /** Beside the figure, e.g. "63%". */
  share?: string;
  /** Carries the orange. Without one in the list, the first bar does. */
  accent?: boolean;
  /** Where the label leads; with no `path` on the list, nowhere. */
  queryParams?: Params;
}

/**
 * A few named amounts as bars, in the order the caller gives them. One carries
 * the accent; the figure is always written beside its bar. With `path`, each
 * label is a link there with its item's `queryParams`.
 */
@Component({
  selector: 'app-bar-list',
  standalone: true,
  imports: [DecimalPipe, RouterLink],
  templateUrl: './bar-list.html',
  styleUrl: './bar-list.scss',
})
export class BarListComponent {
  readonly items = input.required<BarItem[]>();
  readonly path = input<string>('');

  readonly bars = computed(() => {
    const items = this.items();
    const max = Math.max(...items.map((i) => i.value), 1);
    const chosen = Math.max(items.findIndex((i) => i.accent), 0);
    return items.map((item, i) => ({ ...item, accent: i === chosen, width: (item.value / max) * 100 }));
  });

  readonly shares = computed(() => this.items().some((i) => i.share));
}
