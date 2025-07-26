import { Injectable } from '@angular/core';
import { Destroyer } from '../../commons/destroyer';
import { copy } from '../../utils/json';

@Injectable()
export class UndoService extends Destroyer {

    private readonly limit = 100;

    private items: object[] = [];

    private index: number = -1;

    get canUndo(): boolean {
        return this.index > 0;
    }

    get canRedo(): boolean {
        return this.index < this.items.length - 1;
    }

    constructor() {
        super();
    }

    protected onDestroy(): void {
        this.clear();
        super.onDestroy();
    }

    initialize(item: object): void {
        const clone = copy(item);
        this.items = [clone];
        this.index = 0;
    }

    add(item: object): void {

        if (!item) {
            return;
        }

        const clone = copy(item);

        // limit number of items in history so that the total size doesn't
        // always keep at least one item in memory
        if (this.limit > 0 && this.items.length > this.limit) {
            this.items.shift();
            this.index--;
        }

        // cleanup any redo action that are not valid anymore
        this.items = this.items.slice(0, this.index + 1);
        this.items.push(clone);
        this.index++;
    }

    undo(): object {
        if (!this.canUndo) {
            return;
        }
        this.index--;
        return this.items[this.index];
    }

    redo(): object {
        if (!this.canRedo) {
            return
        }
        this.index++;
        return this.items[this.index];
    }

    clear(): void {
        this.items = [];
        this.index = -1;
    }

}
