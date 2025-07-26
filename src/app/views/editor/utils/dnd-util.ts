import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { View, ViewParent } from '../../dashboard/dynamic/models/views/view';
import { Widget } from '../../dashboard/dynamic/models/widgets/widget';

export function dropListConnectedTo(view: View): string[] {
    return view ? getIdsRecursive(view) : [];
}

export function filterDropListConnectedTo(view: View): string[] {
    return view ? getFilterIdsRecursive(view) : [];
}

function getIdsRecursive(view: any): string[] {
    let ids = [];
    if (view instanceof ViewParent) {
        const children = view.children;
        const length = children?.length;
        if (length) {
            for (let i = 0; i < length; i++) {
                const c = children[i];
                ids = ids.concat(getIdsRecursive(c));
            }
        }
        ids.push(view.id);
    }
    return ids;
}

function getFilterIdsRecursive(view: any): string[] {
    let ids = [];
    if (view instanceof ViewParent) {
        const children = view.children;
        const length = children?.length;
        if (length) {
            for (let i = 0; i < length; i++) {
                const c = children[i];
                if (c instanceof Widget) {
                    ids.push(c.filters.id);
                } else {
                    ids = ids.concat(getFilterIdsRecursive(c))
                }
            }
        }
    }
    return ids;
}

export function hasChildArray(view: any): boolean {
    return !!view.children;
}

export function hasChild(view: any): boolean {
    return !!view?.children?.length;
}

export function isNest(view: any): boolean {
    const children = view?.children as any[];
    if (children?.length) {
        return children.some(x => hasChild(x));
    }
    return false;
}

export function isSameContainer(event: CdkDragDrop<any>): boolean {
    return event.previousContainer.id === event.container.id;
}

export function ignoreDrop(event: CdkDragDrop<any>): boolean {
    return isSameContainer(event) && event.previousIndex === event.currentIndex;
}
