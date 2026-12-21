import { Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

export interface BarItem {
  label: string;
  value: number;
}

/**
 * A few named amounts as bars, longest first as the caller orders them. The
 * first one carries the accent; the figure is always written beside its bar.
 */
@Component({
  selector: 'app-bar-list',
  standalone: true,
  imports: [DecimalPipe],
  templateUrl: './bar-list.html',
  styleUrl: './bar-list.scss',
})
export class BarListComponent {
  readonly items = input.required<BarItem[]>();

  readonly bars = computed(() => {
    const max = Math.max(...this.items().map((i) => i.value), 1);
    return this.items().map((i) => ({ ...i, width: (i.value / max) * 100 }));
  });
}
