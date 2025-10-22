import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { AfterContentInit, Directive, ElementRef, Input } from '@angular/core';

@Directive({
    selector: '[autoFocus]'
})
export class AutoFocusDirective implements AfterContentInit {

    @Input('delay') delay: number = 800;

    @Input('autoFocus') set _autoFocus(value: any) {
        this.autoFocus = coerceBooleanProperty(value);
    }

    private autoFocus: boolean = true;

    constructor(private readonly el: ElementRef) {
        // No operation
    }

    ngAfterContentInit(): void {
        const host: HTMLElement = this.el?.nativeElement;
        if (this.autoFocus && host && host !== document.activeElement) {
            const delay = this.delay || 0;
            const to = setTimeout(() => {
                host && host.focus();
                clearTimeout(to);
            }, delay);
        }
    }

}
