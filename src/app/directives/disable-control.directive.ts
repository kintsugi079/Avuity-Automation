import { AfterContentInit, Directive, Input } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
    selector: '[disableControl]'
})
export class DisableControlDirective implements AfterContentInit {

    @Input() disableControl: boolean;

    constructor(private ngControl: NgControl) {
        // Do nothing
    }

    ngAfterContentInit(): void {
        const control = this.ngControl.control;
        if (control) {
            const action = this.disableControl ? 'disable' : 'enable';
            this.ngControl.control[action]();
        }
    }

}