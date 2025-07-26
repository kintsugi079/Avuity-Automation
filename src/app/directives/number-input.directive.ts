import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { Directive, ElementRef, Input, OnDestroy, OnInit } from '@angular/core';
import { NgControl } from '@angular/forms';
import { Subscription, fromEvent } from 'rxjs';
import { isNumeric, stopEvent } from '../utils/utils';

@Directive({
    selector: '[numberInput]'
})
export class NumberInputDirective implements OnInit, OnDestroy {

    @Input('nonZero') set _nonZero(value: any) {
        this.nonZero = coerceBooleanProperty(value);
    }

    @Input('fraction') set _fraction(value: any) {
        this.fraction = coerceBooleanProperty(value);
    }

    fraction: boolean;

    nonZero: boolean; // positive non-zero integer only

    private readonly subscription = new Subscription();

    constructor(private el: ElementRef, private ngControl: NgControl) {
        // Do nothing
    }

    ngOnInit(): void {
        const target = this.el.nativeElement;
        this.subscription.add(fromEvent(target, 'beforeinput').subscribe((event: any) => this.onKey(event, target.value)));
        this.subscription.add(fromEvent(target, 'paste').subscribe((event: ClipboardEvent) => this.onPaste(event)));
    }

    ngOnDestroy(): void {
        this.subscription.unsubscribe();
    }

    // Allows 0-9, for fraction dot(.) characters in input
    private onKey(event: any, oldValue: any): void {
        const key = event.data;

        if (!key) {
            return;
        }

        if (key.match(/[0-9]/)) {
            if (this.nonZero) {
                const newValue: any = oldValue + key;
                const currentValue: number = parseInt(newValue);
                if (currentValue < 1) {
                    stopEvent(event);
                }
            }
            return;
        }

        if (this.fraction && key === '.') {
            if (!String(oldValue || '').includes('.')) {
                return;
            }
        }

        stopEvent(event);
    }

    private onPaste(event: ClipboardEvent): void {
        const data = event.clipboardData;
        const pastedData = data.getData('Text').trim();
        if (!isNumeric(pastedData)) {
            this.setPasteError();
            stopEvent(event);
            return;
        }
        if (this.nonZero) {
            const currentValue: number = parseInt(pastedData);
            if (currentValue < 1) {
                stopEvent(event);
                return;
            }
        }
        if (!this.fraction && pastedData.includes('.')) {
            this.setPasteError();
            stopEvent(event);
        }
    }

    private setPasteError(): void {
        const control = this.ngControl.control;
        control.setErrors({ paste: true });
        control.markAsTouched({ onlySelf: true });
        control.markAsDirty();
    }

}
