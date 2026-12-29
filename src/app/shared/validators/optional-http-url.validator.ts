import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

export function optionalHttpUrlValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = typeof control.value === 'string' ? control.value.trim() : '';
    if (!value) {
      return null;
    }

    try {
      const parsed = new URL(value);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:'
        ? null
        : { invalidUrl: true };
    } catch {
      return { invalidUrl: true };
    }
  };
}