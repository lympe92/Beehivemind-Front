import { Component, DestroyRef, forwardRef, inject, Injector, Input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  ControlValueAccessor,
  FormBuilder,
  FormControl,
  FormGroup,
  FormGroupDirective,
  NG_VALUE_ACCESSOR,
  ReactiveFormsModule,
} from '@angular/forms';
import { merge, Observable, of, switchMap } from 'rxjs';
import { SAFormControlNameDirective } from '../../../../core/directives/dynamic-field.directive';
import { ErrorsComponent } from '../errors/errors.component';
import { FieldOption } from '../../../../core/models/form-fields.model';

@Component({
  selector: 'app-form-select',
  templateUrl: './select.component.html',
  standalone: true,
  hostDirectives: [
    {
      directive: SAFormControlNameDirective,
      inputs: ['formControlName'],
    },
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SelectComponent),
      multi: true,
    },
  ],
  imports: [ErrorsComponent, ReactiveFormsModule],
})
export class SelectComponent implements ControlValueAccessor {
  @Input() label!: string;
  /** A field with no required rule says "(optional)" after its label; false leaves the label as written. */
  @Input() showOptional: boolean = true;
  @Input() placeholder: string = '';
  @Input() isMultiple = false;
  @Input() options?: Observable<FieldOption[]> | ((value: unknown) => Observable<FieldOption[]>);
  @Input() cascadeFrom?: string;

  /**
   * A signal, not a plain field: the options arrive in a microtask (and a
   * cascading select's on every change of its source), and the app runs
   * without zone.js — assigning an array there never re-rendered the list, so
   * every select in a form dialog (Add Inspection's apiary and beehive) was empty.
   */
  readonly resolvedOptions = signal<FieldOption[]>([]);
  value: string = '';
  disabled: boolean = false;
  private _saFormControlName?: SAFormControlNameDirective | null;
  /** The host FormControlName, resolved on first use: it cannot be injected during construction,
   *  and resolving it in a microtask left the required marker unrendered under OnPush. */
  get saFormControlName(): SAFormControlNameDirective | null {
    if (this._saFormControlName === undefined) {
      this._saFormControlName = this.injector.get(SAFormControlNameDirective, null);
    }
    return this._saFormControlName;
  }
  form!: FormGroup;

  private destroyRef = inject(DestroyRef);

  constructor(
    private injector: Injector,
    private formBuilder: FormBuilder,
  ) {
    queueMicrotask(() => this.setupOptions());

    this.form = this.formBuilder.group({
      select: [this.isMultiple ? [] : null],
    });

    this.form.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(x => {
      this.onChange(x.select);
      this.onTouched();
    });
  }

  private setupOptions(): void {
    if (typeof this.options === 'function') {
      const parentForm = (this.saFormControlName?.formDirective as FormGroupDirective)?.form;
      const sourceControl = parentForm?.get(this.cascadeFrom!);
      if (!sourceControl) return;

      merge(of(sourceControl.value), sourceControl.valueChanges)
        .pipe(
          switchMap(val => (this.options as (v: unknown) => Observable<FieldOption[]>)(val)),
          takeUntilDestroyed(this.destroyRef),
        )
        .subscribe(opts => this.resolvedOptions.set(opts));
    } else if (this.options) {
      this.options
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe(opts => this.resolvedOptions.set(opts));
    }
  }

  onChange: (value: unknown) => void = () => {};
  onTouched: () => void = () => {};

  writeValue(value: unknown): void {
    if (value !== undefined) {
      this.value = value as string;
      this.form.get('select')?.patchValue(value, { emitEvent: false });
    }
  }

  registerOnChange(fn: (value: unknown) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    const control = this.form.get('select');
    if (isDisabled) control?.disable({ emitEvent: false });
    else control?.enable({ emitEvent: false });
  }

  isFieldValid(): boolean {
    if (!this.saFormControlName?.errors) return false;
    const hasErrors = Object.entries(this.saFormControlName.errors).some(([, v]) => v !== false);
    return hasErrors && !this.saFormControlName.valid && !!this.saFormControlName.touched;
  }

  get isRequired(): boolean {
    const control = this.saFormControlName?.control;
    if (!control?.validator) return false;
    const errors = control.validator(new FormControl(''));
    return errors?.['required'] !== undefined;
  }
}
