import { CdkDrag } from '@angular/cdk/drag-drop';
import { ILayout as Layout } from '../../dashboard/dynamic/models/layout';

export interface CdkDragEvent<T> {
    source: CdkDrag<T>;
    dragging: boolean;
}

export class LayoutEvent {
    layout?: string | Layout; // landing layout
    layouts?: Layout[];
}

export interface ModifyEvent {
    modified?: boolean;
    renewed?: boolean;
}

export interface SelectionEvent {
    data: any;
    renew?: boolean;
    scroll?: boolean; // default true
}

export interface TabEvent {
    tab: string; // tab name
    panel?: string; // expansiontion panel of tab content
}
