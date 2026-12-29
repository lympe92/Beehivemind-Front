import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DialogRef } from '@angular/cdk/dialog';
import { MODAL_DATA } from '../../../../../core/modal/modal.types';
import { Beehive, beehiveLabel } from '../../../../../core/models/beehive.model';
import { ModalShellComponent } from '../modal-shell/modal-shell';

export interface MoveBeehivesModalData {
  /** The hive whose Move was pressed: it starts ticked. */
  hive: Beehive;
  /** Where it stands now. */
  from: { id: number; name: string };
  /** Every hive of that apiary, the pressed one among them: others can go along. */
  hives: Beehive[];
  /** The team's other apiaries. */
  apiaries: { id: number; name: string }[];
  /**
   * Treatments with doses still to give, by hive id: the name of each one.
   * A treatment is written under the apiary it started in and stays there.
   */
  treatments: Record<number, string[]>;
}

export interface MoveBeehivesResult {
  apiaryId: number;
  /** `YYYY-MM-DD`, today or earlier. */
  movedAt: string;
  beehiveIds: number[];
}

/** Today as the date field writes it, in the beekeeper's own time zone. */
export function todayLocal(now = new Date()): string {
  const two = (n: number) => String(n).padStart(2, '0');

  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}`;
}

/**
 * Moves a hive, or several of one apiary, to another apiary. Nothing about a
 * hive changes but where it stands: its number, its queen and everything
 * recorded on it go with it, which is what the first line says.
 */
@Component({
  selector: 'app-move-beehives-modal',
  standalone: true,
  imports: [FormsModule, ModalShellComponent],
  templateUrl: './move-beehives-modal.html',
  // The hive picker is the treatment dialog's own; one sheet for both.
  styleUrl: '../treatment-session-modal/treatment-session-modal.scss',
})
export class MoveBeehivesModalComponent {
  private dialogRef = inject<DialogRef<MoveBeehivesResult>>(DialogRef);
  readonly data = inject<MoveBeehivesModalData>(MODAL_DATA);

  readonly label = beehiveLabel;
  readonly today = todayLocal();

  readonly target = signal<number | null>(this.data.apiaries.length === 1 ? this.data.apiaries[0].id : null);
  readonly movedAt = signal<string>(this.today);
  readonly checked = signal<Set<number>>(new Set([this.data.hive.id]));
  /** Set by a press on Move with something missing: the errors show from then on. */
  readonly pressed = signal(false);

  readonly allChecked = computed(() => this.data.hives.every(h => this.checked().has(h.id)));

  /** One hive, the one pressed: the dialog is about it. More, or another: about the apiary's hives. */
  readonly single = computed(() => this.checked().size === 1 && this.checked().has(this.data.hive.id));
  readonly title = computed(() => (this.single() ? `Move ${beehiveLabel(this.data.hive)}` : 'Move hives'));
  readonly subtitle = computed(() => (this.single() ? `Now in ${this.data.from.name}` : `From ${this.data.from.name}`));
  readonly submitLabel = computed(() => {
    const n = this.checked().size;

    return n === 1 ? 'Move hive' : `Move ${n} hives`;
  });

  readonly dateError = computed(() => {
    const day = this.movedAt();
    if (!day) return 'Enter the day the hives were moved.';

    return day > this.today ? 'The day cannot be after today.' : null;
  });

  /** One line per ticked hive that is part of a treatment with doses left. */
  readonly warnings = computed(() =>
    this.data.hives
      .filter(h => this.checked().has(h.id) && this.data.treatments[h.id]?.length)
      .map(h => `${beehiveLabel(h)} is part of ${this.data.treatments[h.id].join(', ')}, with doses still to give.`),
  );

  isChecked(id: number): boolean {
    return this.checked().has(id);
  }

  toggle(id: number, on: boolean): void {
    const next = new Set(this.checked());
    on ? next.add(id) : next.delete(id);
    this.checked.set(next);
  }

  toggleAll(on: boolean): void {
    this.checked.set(new Set(on ? this.data.hives.map(h => h.id) : []));
  }

  cancel(): void {
    this.dialogRef.close();
  }

  confirm(): void {
    this.pressed.set(true);

    const apiaryId = this.target();
    if (apiaryId === null || this.dateError() || this.checked().size === 0) return;

    this.dialogRef.close({ apiaryId, movedAt: this.movedAt(), beehiveIds: Array.from(this.checked()) });
  }
}
