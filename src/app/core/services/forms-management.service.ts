import { Injectable } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, UntypedFormBuilder, ValidationErrors, ValidatorFn } from '@angular/forms';
import { DynamicField } from '../models/form.model';

/** Kept here, not imported from the form's validators: the service must not depend on a component's folder. */
const notNegative: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const value = control.value;
  if (value === null || value === undefined || value === '') return null;
  return Number(value) < 0 ? { greaterThanOrEqual: { min: 0, actual: value } } : null;
};

export type ConditionOperator =
  | 'equals'
  | 'notEquals'
  | 'greaterThan'
  | 'lessThan'
  | 'greaterThanOrEqual'
  | 'lessThanOrEqual'
  | 'includes'
  | 'notIncludes'
  | 'empty'
  | 'notEmpty'
  | 'custom';

export type ConditionAction =
  | 'disable'
  | 'enable'
  | 'show'
  | 'hide'
  | 'clear'
  | 'required'
  | 'optional';

@Injectable({
  providedIn: 'root',
})
export class FormManagementService {
  constructor(private fb: UntypedFormBuilder) {}

  getDynamicForm(fields: DynamicField[]): FormGroup {
    const group: Record<string, AbstractControl> = {};
    fields.forEach(f => {
      group[f.name] = new FormControl(
        {
          value: this.getRightFormControlValue(f),
          disabled: this.getInitialFieldDisabledStatus(f, fields),
        },
        {
          validators: this.rulesOf(f),
          asyncValidators: f.asyncValidators || [],
        },
      );
    });
    return new FormGroup(group);
  }

  /** A number field refuses a negative value unless it says it takes one. */
  private rulesOf(field: DynamicField): ValidatorFn[] {
    const rules = field.syncValidators ?? [];
    return field.type === 'number' && !field.allowNegative ? [...rules, notNegative] : rules;
  }

  private getRightFormControlValue(field: DynamicField): unknown {
    if (field.type === 'date') return (field.value as string | undefined)?.split('T')[0] || '';
    return field.value ?? null;
  }

  private getInitialFieldDisabledStatus(field: DynamicField, formFields: DynamicField[]): boolean {
    const triggerField = formFields.find(
      f => f.name === field.conditions?.disabled?.[0].triggerField,
    );

    if (!triggerField) return false;
    if (!field?.conditions?.disabled?.[0]) return false;

    return this.evaluateCondition(
      field.conditions?.disabled[0]?.operator ?? 'equals',
      field.conditions?.disabled[0].triggerValue,
      triggerField.value,
    );
  }

  /**
   * Re-evaluates every `conditions.disabled` rule against the trigger's current
   * value and disables or enables the *target* field (the one carrying the
   * rule). A disabled control is left out of `form.value`, which is what a
   * caller submitting the value expects.
   */
  disableFieldsIfNeeded(form: FormGroup, fields: DynamicField[]): void {
    fields.forEach(f => {
      const condition = f.conditions?.disabled?.[0];
      if (!condition) return;

      const trigger = form.get(condition.triggerField);
      const target = form.get(f.name);
      if (!trigger || !target) return;

      const shouldDisable = this.evaluateCondition(
        condition.operator ?? 'equals',
        condition.triggerValue,
        trigger.value,
      );

      if (shouldDisable && target.enabled) {
        target.disable({ emitEvent: false });
      } else if (!shouldDisable && target.disabled) {
        target.enable({ emitEvent: false });
      }
    });
  }

  /**
   * The names of the fields whose `conditions.visible` rule does not hold now:
   * the form leaves them out of the page, and out of its value (the control
   * is disabled, so its rules do not hold a hidden field against the user).
   */
  hiddenFields(form: FormGroup, fields: DynamicField[]): Set<string> {
    const hidden = new Set<string>();
    fields.forEach(f => {
      const condition = f.conditions?.visible?.[0];
      if (!condition) return;

      const trigger = form.get(condition.triggerField);
      const target = form.get(f.name);
      if (!trigger || !target) return;

      const visible = this.evaluateCondition(condition.operator ?? 'equals', condition.triggerValue, trigger.value);
      if (!visible) {
        hidden.add(f.name);
        if (target.enabled) target.disable({ emitEvent: false });
      } else if (target.disabled && !f.conditions?.disabled?.length) {
        target.enable({ emitEvent: false });
      }
    });
    return hidden;
  }

  private evaluateCondition(operator: ConditionOperator, value: unknown, triggerValue: unknown): boolean {
    switch (operator) {
      case 'equals':            return triggerValue === value;
      case 'notEquals':         return triggerValue !== value;
      case 'greaterThan':       return Number(triggerValue) > Number(value);
      case 'lessThan':          return Number(triggerValue) < Number(value);
      case 'greaterThanOrEqual': return Number(triggerValue) >= Number(value);
      case 'lessThanOrEqual':   return Number(triggerValue) <= Number(value);
      case 'includes':          return Array.isArray(triggerValue) && triggerValue.includes(value);
      case 'notIncludes':       return Array.isArray(triggerValue) && !triggerValue.includes(value);
      case 'empty':             return !!triggerValue;
      case 'notEmpty':          return triggerValue !== null && triggerValue !== undefined && triggerValue !== '';
      default:                  return triggerValue === value;
    }
  }

  getRangeFormFieldForm(): FormGroup {
    return this.fb.group({
      minValue: [null, []],
      maxValue: [null, []],
    });
  }
}
