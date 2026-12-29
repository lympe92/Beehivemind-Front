import { Directive, ElementRef, HostListener, Input, OnChanges, inject } from '@angular/core';

/**
 * A number field that cannot hold a negative value: the minus sign cannot be
 * typed or pasted, and the browser's own arrows stop at the field's `min`
 * (0 when the field names none). The validator still refuses a negative; this
 * is so that one is never on screen to be refused.
 *
 * `<input type="number" appNoNegative>`, or `[appNoNegative]="false"` on the
 * rare field that takes one (a latitude).
 */
@Directive({
  selector: 'input[appNoNegative]',
  standalone: true,
})
export class NoNegativeDirective implements OnChanges {
  private readonly field = inject<ElementRef<HTMLInputElement>>(ElementRef).nativeElement;

  @Input() appNoNegative: boolean | '' = true;

  private get on(): boolean {
    return this.appNoNegative !== false && this.field.type === 'number';
  }

  ngOnChanges(): void {
    // After the template's own attributes, so a field's `min="1"` stays.
    queueMicrotask(() => {
      if (this.on && !this.field.hasAttribute('min')) this.field.setAttribute('min', '0');
    });
  }

  /** `e` and `+` go with the minus: "1e-3" and "+-1" are the other ways in. */
  @HostListener('keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    if (this.on && !event.ctrlKey && !event.metaKey && ['-', '+', 'e', 'E'].includes(event.key)) event.preventDefault();
  }

  /** Paste, drop and anything a keyboard that sends no keydown writes. */
  @HostListener('beforeinput', ['$event'])
  onBeforeInput(event: InputEvent): void {
    if (!this.on) return;
    const text = event.data ?? event.dataTransfer?.getData('text') ?? '';
    if (/[-+eE]/.test(text)) event.preventDefault();
  }
}
