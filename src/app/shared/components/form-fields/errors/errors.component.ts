import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { ValidationErrors } from '@angular/forms';

interface ErrorParams {
  requiredLength?: number;
  maximumLength?: number;
  min?: number;
  max?: number;
  /** A validator may carry its own copy — `{ message }` — and it wins. */
  message?: string;
}

const ERROR_MESSAGES: Record<string, (params?: ErrorParams) => string> = {
  required:           ()  => 'This field is required',
  email:              ()  => 'Invalid email address',
  minLength:          (p) => `Minimum ${p?.requiredLength} characters required`,
  maxLength:          (p) => `Maximum ${p?.maximumLength} characters allowed`,
  range:              (p) => `Value must be between ${p?.min} and ${p?.max}`,
  number:             ()  => 'Must be a number',
  min:                (p) => `Must be ${p?.min} or more`,
  apiValidator:       ()  => 'This value is not available',
  lessThan:           (p) => `Must be less than ${p?.max}`,
  greaterThan:        (p) => `Must be greater than ${p?.min}`,
  lessThanOrEqual:    (p) => `Must be ${p?.max} or less`,
  greaterThanOrEqual: (p) => `Must be ${p?.min} or more`,
  equalTo:            ()  => 'Fields do not match',
  notEqualTo:         ()  => 'Fields must be different',
  notEmpty:           ()  => 'The related field must have a value',
  pattern:            ()  => 'Check the format',
};

/** The validation message list. Styles: `.error` in styles/components/forms/forms.css. */
@Component({
  selector: 'app-form-errors',
  templateUrl: './errors.component.html',
  standalone: true,
})
export class ErrorsComponent implements OnChanges {
  @Input() errors!: ValidationErrors | null;
  errorMessages: string[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['errors']?.currentValue) {
      this.errorMessages = [];
      return;
    }

    this.errorMessages = Object.entries(changes['errors'].currentValue)
      .filter(([, value]) => value !== false)
      .map(([key, value]) => {
        const params = value as ErrorParams;
        if (params && typeof params === 'object' && typeof params.message === 'string') {
          return params.message;
        }
        const fn = ERROR_MESSAGES[key];
        return fn ? fn(params) : key;
      });
  }
}
