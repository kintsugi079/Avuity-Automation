import { ViewType, WidgetType } from './view-type';
import { LinearLayout } from './views/linear-layout';
import { Unknown } from './views/unknown';
import { View, ViewParent } from './views/view';
import { LocationPerformace } from './widgets/location-performace';
import { MostBookedFloors } from './widgets/most-booked-floors';

export { };

declare module './views/view' {
    interface View {
        create<T>(source?: any): T;
    }
}

View.prototype.create = function <T>(source?: any): T {
    function createObject(source?: any): any {

        if (!source) {
            return undefined;
        }

        const type: ViewType | WidgetType = source.type;

        switch (type) {

            // View Types
            case ViewType.LinearLayout:
                return new LinearLayout(source);

            // Widget Types
            case WidgetType.LocationPerformance:
                return new LocationPerformace(source);

            case WidgetType.MostBookedFloors:
                return new MostBookedFloors(source);

            // Fallback
            default:
                return new Unknown(source);
        }
    }
    return createObject(source) as T;
}

export function createView(source: any): ViewParent {
    const type = source.type as ViewType;
    switch (type) {
        case ViewType.LinearLayout:
            return new LinearLayout(source);
        default:
            throw new Error(`'${type}' not allowed as layout.`);
    }
}
