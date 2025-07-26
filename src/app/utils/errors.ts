import { AbstractControl, NgForm } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';

/** Error when invalid control is dirty, touched, or submitted. */
export class InstantError implements ErrorStateMatcher {

    isErrorState(control: AbstractControl | null, form: NgForm): boolean {
        const isSubmitted = form?.submitted;
        return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
    }

}
