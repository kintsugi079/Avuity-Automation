import { FlatTreeControl } from '@angular/cdk/tree';
import { View } from '../../../../views/dashboard/dynamic/models/views/view';
import { BaseKeyHandler, hasFocusOnInput } from '../../models/key-handler';

export interface FlatNode {
    expandable: boolean;
    id: string;
    name: string;
    level: number;
    data: View;
    hovering?: boolean;
    parent?: FlatNode | null;
    disabled?: boolean;
}

export enum Direction {
    Up = 'up',
    Down = 'down',
    Left = 'left',
    Right = 'right',
    Start = 'start',
    End = 'end'
}

export interface IExplorer {
    allowCut: boolean;
    allowCopy: boolean;
    allowClone: boolean;
    canPaste: boolean;
    cutNode(): void;
    copyNode(): void;
    cloneNode(): void;
    pasteNode(): void;
    clearCut(): void;
}

export class TreeControl extends FlatTreeControl<FlatNode> {

    /* Get the parent node of a node */
    getParentNode(node: FlatNode): FlatNode | null {
        const currentLevel = this.getLevel(node);

        if (currentLevel < 1) {
            return null;
        }

        const { dataNodes } = this;

        const startIndex = dataNodes.indexOf(node) - 1;

        for (let i = startIndex; i >= 0; i--) {
            const currentNode = dataNodes[i];

            if (this.getLevel(currentNode) < currentLevel) {
                return currentNode;
            }
        }
    }

    getNode(data: any): FlatNode | null {
        return this.dataNodes.find(n => n.id == data.id);
    }

}

export class KeyHandler extends BaseKeyHandler {

    constructor(private explorer: IExplorer) {
        super();
    }

    onKey(event: KeyboardEvent): void {
        const key = event.key;
        const ctrl = event.ctrlKey;

        if (key === 'Escape') {
            this.explorer.clearCut();
            return;
        }

        if (hasFocusOnInput()) {
            return;
        }

        if (ctrl && (key === 'x' || key === 'X')) {
            if (this.explorer.allowCut) {
                event.preventDefault();
                this.explorer.cutNode();
            }
            return;
        }

        if (ctrl && (key === 'c' || key === 'C')) {
            if (this.explorer.allowCopy) {
                event.preventDefault();
                this.explorer.copyNode();
            }
            return;
        }

        if (ctrl && (key === 'd' || key === 'D')) {
            if (this.explorer.allowClone) {
                event.preventDefault();
                this.explorer.cloneNode();
            }
            return;
        }

        if (ctrl && (key === 'v' || key === 'V')) {
            if (this.explorer.canPaste) {
                event.preventDefault();
                this.explorer.pasteNode();
            }
            return;
        }
    }

}
