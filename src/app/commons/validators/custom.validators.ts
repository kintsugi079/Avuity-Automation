import { AbstractControl, ValidationErrors } from '@angular/forms';

export function integerValidator(control: AbstractControl): ValidationErrors | null {
  if (control.value === null || control.value === undefined || control.value === '') {
    return null;
  }
  const value = Number(control.value);
  if (isNaN(value) || !Number.isInteger(value) || value < 0) {
    return { notInteger: true };
  }
  return null;
}

export function timeRangeValidator(startTimeField: string = 'bookingStartTime', endTimeField: string = 'bookingEndTime') {
  return (group: AbstractControl): ValidationErrors | null => {
    const startTime = group.get(startTimeField)?.value;
    const endTime = group.get(endTimeField)?.value;
    if (startTime && endTime) {
      const start = new Date(`2000-01-01 ${startTime}`);
      const end = new Date(`2000-01-01 ${endTime}`);
      if (end <= start) {
        return { invalidTimeRange: true };
      }
    }
    return null;
  };
}


