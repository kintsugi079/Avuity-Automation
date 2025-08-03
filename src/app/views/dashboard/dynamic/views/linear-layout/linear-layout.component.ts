import { Component, Injector, ViewChild, ViewContainerRef } from '@angular/core';
import { LinearLayout } from '../../models/views/linear-layout';
import { View } from '../../models/views/view';
import { ViewComponent } from '../view.component';

@Component({
    standalone: false,
    selector: 'linear-layout',
    templateUrl: './linear-layout.component.html',
    styleUrls: ['./linear-layout.component.scss'],
    host: {
        '[class.flex-row]': 'horizontal',
        '[class.flex-col]': 'vertical',
        '[class.flex-grow]': 'grow',
        '[class.background]': 'hasBackground',
        '[style.gap]': 'gap',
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
export class LinearLayoutComponent extends ViewComponent<LinearLayout> {

    @ViewChild('host', { read: ViewContainerRef, static: true }) host!: ViewContainerRef;

    private containerInitialized: boolean;

    get children(): View[] {
        return this.config.children;
    }

    constructor(injector: Injector) {
        super(injector);
    }

    protected onInitialize(): void {
        this.initializeContainer();
    }

    private initializeContainer(): void {
        if (this.containerInitialized || !this.config) {
            return;
        }
        for (let i = 0; i < this.children?.length; i++) {
            const child: View = this.children[i];
            const componentRef = this.getComponentRef(this.host, child.type);
            (componentRef.instance as ViewComponent<View>).config = child;
            this.host.insert(componentRef.hostView);
        }
        this.containerInitialized = true;
    }

    protected onDestroy(): void {
        if (this.host?.length) {
            this.host.clear();
        }
        super.onDestroy();
    }

}
