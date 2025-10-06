import { fromEvent, map, Subscription } from 'rxjs';
import { IEditor } from '../../../commons/page';

const EVENT_CAPTURE_SIZE: number = 2;

const EVENT_CAPTURE_ELAPSED_TIME: number = 500;

const editors: IEditor[] = [];

function instanceOfPage(object: any): object is IEditor {
    return 'discardChanges' in object;
}

export function hasFocusOnInput(): boolean {
    const tag = document.activeElement.tagName;
    return tag === 'INPUT' || tag === 'TEXTAREA';
}

export interface IKeyHandler {
    destroy(): void;
}

export abstract class BaseKeyHandler implements IKeyHandler {

    private keySubscription: Subscription;

    protected isDestroyed: boolean;

    constructor() {
        this.addKeyEventListener();
    }

    private addKeyEventListener(): void {
        this.keySubscription = fromEvent(document, 'keydown')
            .pipe(map((event: KeyboardEvent) => this.onKey(event)))
            .subscribe();
    }

    destroy(): void {
        this.isDestroyed = true;
        if (this.keySubscription) {
            this.keySubscription.unsubscribe();
        }
    }

    abstract onKey(event: KeyboardEvent): void;

}

// Page key handler
export class KeyHandler extends BaseKeyHandler {

    private eventHandler: any;

    private readonly keyEvents: KeyboardEvent[] = [];

    constructor(private page: IEditor) {
        super();
        editors.push(page);
    }

    destroy(): void {
        super.destroy();
        editors.remove(this.page);
        if (this.eventHandler) {
            clearTimeout(this.eventHandler);
        }
    }

    onKey(event: KeyboardEvent): void {

        if (this.isDestroyed || !this.page) {
            return;
        }

        if (this.page.isDestroyed) {
            return;
        }

        if (editors.getLastItem() !== this.page) {
            return;
        }

        const key = event.key;
        const alt = event.altKey;
        const ctrl = event.ctrlKey;
        const shift = event.shiftKey;
        const altShift = alt && shift;
        const ctrlShift = ctrl && shift;

        if (ctrl && (key === 's' || key === 'S')) {
            if (this.page.canSave) {
                event.preventDefault();
                this.page.save();
            }
            return;
        }

        if (key === 'F2') {
            if (this.page.canRename) {
                event.preventDefault();
                this.page.rename();
            }
            return;
        }

        if (altShift && key === 'D') {
            if (this.page.canClone) {
                event.preventDefault();
                this.page.clone();
            }
            return;
        }

        if (!hasFocusOnInput()) {
            // If a input field or text-area is not in focus
            if (ctrl && key === 'z') {
                if (this.page.canUndo) {
                    event.preventDefault();
                    this.page.undo();
                }
                return;
            }

            if ((ctrlShift && key === 'Z') || (ctrl && key === 'y')) {
                if (this.page.canRedo) {
                    event.preventDefault();
                    this.page.redo();
                }
                return;
            }

            if (key === 'Delete') {
                if (instanceOfPage(this.page)) {
                    if (shift && this.page.canDelete) {
                        event.preventDefault();
                        this.page.delete();
                    } else if (this.page.canDeleteSelection) {
                        event.preventDefault();
                        this.page.deleteSelection();
                    }
                }
                return;
            }
        }

        if (shift && key === 'Escape') {
            if (this.page.canSave) {
                event.preventDefault();
                this.page.discard();
            }
            return;
        }

        if (this.page.canSave) {
            if (instanceOfPage(this.page)) {
                this.insertKeyEvent(event);

                if (this.isConsecutive('Escape')) {
                    event.preventDefault();
                    this.page.discard();
                    return;
                }

                if (key === 'Escape') {
                    this.clearKeyEvents();
                    return;
                }
            }
        }

        this.page.onKeyDown(event);
    }

    private insertKeyEvent(event: KeyboardEvent): void {
        this.keyEvents.unshift(event);
        this.resizeKeyEvents();
    }

    private clearKeyEvents(): void {
        this.eventHandler = setTimeout(() => {
            if (this.isDestroyed) {
                return;
            }
            this.keyEvents.clear();
        }, EVENT_CAPTURE_ELAPSED_TIME);
    }

    // Keep consecutive EVENT_CAPTURE_SIZE events.
    private resizeKeyEvents(): void {
        if (this.keyEvents?.length > EVENT_CAPTURE_SIZE) {
            this.keyEvents.length = EVENT_CAPTURE_SIZE;
        }
    }

    private isConsecutive(key: string): boolean {
        return this.keyEvents.length >= EVENT_CAPTURE_SIZE && this.keyEvents.every(e => e.key === key);
    }

}
