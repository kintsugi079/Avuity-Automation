import { ComponentRef, ViewContainerRef } from '@angular/core';
import { ViewType, WidgetType } from '../models/view-type';
import { LocationPerformanceWidget } from '../widgets/location-performance/location-performance.widget';
import { MostBookedFloorsWidget } from '../widgets/most-booked-floors/most-booked-floors.widget';
import { FallbackViewComponent } from './fallback-view/fallback-view.component';
import { LinearLayoutComponent } from './linear-layout/linear-layout.component';

export { };

declare module './linear-layout/linear-layout.component' {
    interface LinearLayoutComponent {
        getComponentRef(host: ViewContainerRef, type: string, ...disallowed: string[]): ComponentRef<any>;
    }
}

/**
 * @param host The view container reference
 * @param view The requested view
 * @param disallowed List of type which are not allowed
 * @returns ComponentRef<any>
 */
export function getComponentRef(host: ViewContainerRef, type: string, ...disallowed: string[]): ComponentRef<any> {
    if (disallowed.includes(type)) {
        throw new Error(`${type} is not a allowed as child.`);
    }
    const component = getComponent(type);
    return host.createComponent(component, { injector: host.injector });
}

export function getComponent(type: ViewType | WidgetType | string): any {
    switch (type) {

        // View Types
        case ViewType.LinearLayout:
            return LinearLayoutComponent;

        // Widget Types
        case WidgetType.LocationPerformance:
            return LocationPerformanceWidget;

        case WidgetType.MostBookedFloors:
            return MostBookedFloorsWidget;

        // Fallback
        default:
            return FallbackViewComponent;
    }
}

LinearLayoutComponent.prototype.getComponentRef = getComponentRef;
