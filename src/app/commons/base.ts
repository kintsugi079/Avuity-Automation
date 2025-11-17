import { stopEvent } from '../utils/utils';
import { Destroyer } from './destroyer';

export abstract class Base extends Destroyer {

    windowWidth: number = window.innerWidth; // innerWidth of window

    constructor() {
        super();
    }

    $safe(value: any): any {
        return value == 'null' ? null : value;
    }

    stopEvent(event: any): void {
        stopEvent(event);
    }

    looseFocus(): void {
        const activeElement = document.activeElement as HTMLElement;
        activeElement.blur(); // loose focus from element
    }

}
