import { WidgetType } from '../view-type';
import { Widget } from './widget';

export class MostBookedFloors extends Widget {

    readonly type = WidgetType.MostBookedFloors;

    get defaultFilters(): any {
        return {
            rows: [
                { type: 'location', multiple: true },
                { type: 'building', multiple: true },
                { type: 'dateRange' }
            ]
        };
    }

    constructor(source?: any) {
        super(source);

        if (!this.pageUrl) {
            this.pageUrl = 'booking-dashboard';
        }
    }

}
