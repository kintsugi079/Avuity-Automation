import { Directive, ElementRef, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { delay, finalize, fromEvent, map, merge, of, switchMap } from 'rxjs';
import { unsubscribe } from '../utils/rxjs';

@Directive({
    selector: '[delayedHover]'
})
export class DelayedHoverDirective implements OnInit {

    @Input('delay') delay: number = 800;

    @Output('delayedHover') hoverEvent$ = new EventEmitter<MouseEvent>();

    constructor(private readonly element: ElementRef) {
        // Do nothing
    }

    ngOnInit(): void {
        const nel = this.element.nativeElement;
        let event: MouseEvent;
        const hide$ = fromEvent(nel, 'mouseleave').pipe(map((e: MouseEvent) => {
            event = e;
            return false;
        }));
        const show$ = fromEvent(nel, 'mouseenter').pipe(map((e: MouseEvent) => {
            event = e;
            return true;
        }));

        const sub = merge(hide$, show$)
            .pipe(
                switchMap((show: boolean) => {
                    return show ? of(true).pipe(delay(this.delay)) : of(false);
                }),
                finalize(() => unsubscribe(sub))
            )
            .subscribe((show: boolean) => {
                if (show && event) {
                    this.hoverEvent$.emit(event);
                }
            });
    }

}
