import { Component, input } from '@angular/core';

export interface StepItem {
  title: string;
  description: string;
}

/**
 * A short sequence across the page on the light ground: a heading, then each
 * step under its number ("Step 1"). Three is the designed count; they stack
 * below 992.
 * Usage: `<section app-steps-row [title]="…" [steps]="…"></section>`.
 */
@Component({
  selector: 'section[app-steps-row]',
  standalone: true,
  templateUrl: './steps-row.html',
  host: { class: 'steps-row band--light' },
})
export class StepsRowComponent {
  title = input.required<string>();
  steps = input.required<StepItem[]>();
}
