import { Component, computed, input } from '@angular/core';
import { JOURNEY, JourneyStep } from '../user-activity';

/**
 * A row's journey: six segments, one per step done, and the step the account
 * is at. A segment is filled for its own step, so someone who came back
 * without an apiary shows the gap.
 */
@Component({
  selector: 'app-journey-track',
  standalone: true,
  templateUrl: './journey-track.html',
  styleUrl: './journey-track.scss',
})
export class JourneyTrackComponent {
  /** The furthest step done, 1 to 6. */
  readonly step = input.required<number>();
  readonly done = input.required<JourneyStep[]>();

  readonly segments = computed(() => JOURNEY.map((s) => ({ ...s, done: this.done().includes(s.key) })));
  readonly label = computed(() => JOURNEY[this.step() - 1]?.label ?? '');
}
