import { WidgetType } from '../view-type';
import { Widget } from './widget';

export class LocationPerformace extends Widget {

    readonly type = WidgetType.LocationPerformance;

    get defaultFilters(): any {
        return {
            rows: [
                { type: 'location' }, { type: 'timeRange', timeGap: 60 },
                { type: 'dateRange' }, { type: 'weekdays' }
            ]
        };
    }

    constructor(source?: any) {
        super(source);

        // Backward compat
        if (!this.title) {
            this.title = 'Location Performance by Building';
        }

        if (!this.pageUrl) {
            this.pageUrl = 'location-performance';
        }
    }

}
