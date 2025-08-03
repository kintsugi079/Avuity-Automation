import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { Component, EventEmitter, Injector, Input, Output } from '@angular/core';
import { ViewType, WidgetType } from '../../../models/view-type';
import { View } from '../../../models/views/view';
import { ViewComponent } from '../view.component';

@Component({
    standalone: false,
    selector: 'linear-layout',
    templateUrl: './linear-layout.component.html',
    styleUrls: ['./linear-layout.component.scss'],
    host: {
        '[id]': 'configId',
        '(pointerup)': 'onClick($event)',
        '(dblclick)': 'onDblClick($event)',
        '[class.selection]': 'highlight',
        '[class.flex-row]': 'horizontal',
        '[class.flex-col]': 'vertical',
        '[class.flex-grow]': 'grow',
        '[class.background]': 'hasBackground',
        '[style.width]': 'width',
        '[style.height]': 'height',
        '[style.min-width]': 'minWidth',
        '[style.min-height]': 'minHeight',
        '[style.max-width]': 'maxWidth',
        '[style.max-height]': 'maxHeight',
        '[style.border-left]': 'borderLeft',
        '[style.border-right]': 'borderRight',
        '[style.border-top]': 'borderTop',
        '[style.border-bottom]': 'borderBottom',
        '[style.background-color]': 'backgroundColor',
        // '[style.gap]': 'gap', // moved to template
        '[style.padding-left]': 'paddingLeft',
        '[style.padding-right]': 'paddingRight',
        '[style.padding-top]': 'paddingTop',
        '[style.padding-bottom]': 'paddingBottom',
        '[style.margin-left]': 'marginLeft',
        '[style.margin-right]': 'marginRight',
        '[style.margin-top]': 'marginTop',
        '[style.margin-bottom]': 'marginBottom',
        '[style.overflow]': 'overflow',
        '[style.display]': 'display'
    }
})
export class LinearLayoutComponent extends ViewComponent {

    View = ViewType;

    Widget = WidgetType;

    @Input() parent?: View;

    @Output('drop') drop$ = new EventEmitter<CdkDragDrop<View, View, any>>();

    get dropList(): string[] {
        const ids = this.editor.dropList;
        return ids.filter(id => id != this.configId);
    }

    get dragDisabled(): boolean {
        return !this.configId;
    }

    get children(): View[] {
        return this.config.children;
    }

    get hasChildren(): boolean {
        return !!this.children;
    }

    get width(): string {
        return '100%'; // for editor it is full width
    }

    constructor(injector: Injector) {
        super(injector);
    }

    drop(event: CdkDragDrop<View, View, any>): void {
        this.drop$.emit(event);
    }

    canGrow(child: View): boolean {
        return child.grow || (child.height && child.height.includes('%'));
    }

    getWidth(child: View): string {
        const width = child.width;
        if (!width) return width;
        const grow = width.includes('%');
        return grow ? '100%' : width;
    }

}
