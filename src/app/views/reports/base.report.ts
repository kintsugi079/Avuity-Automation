import { BasePage } from '../../commons/base.page';
import { IBll } from '../../commons/bll';
import { ChartEvent } from '../../commons/events/chart.event';
import { ChartService } from '../../services/chart/chart.service';

interface ResizeOpts {
    width?: number | 'auto';
    height?: number | 'auto';
}

export abstract class BaseReport extends BasePage {

    datePickerError: boolean = false; // date picker

    readonly ranges: any = {
        'Last Week': [
            this.dayjs().subtract(1, 'weeks').startOf('week'),
            this.dayjs().subtract(1, 'weeks').endOf('week')
        ],
        'Last Month': [
            this.dayjs().subtract(1, 'month').startOf('month'),
            this.dayjs().subtract(1, 'month').endOf('month')
        ],
        'Last 3 Months': [
            this.dayjs().subtract(3, 'month').startOf('month'),
            this.dayjs().subtract(1, 'month').endOf('month')
        ]
    };

    constructor(public bll?: IBll, protected chart?: ChartService) {
        super(bll);
    }

    protected initChart(id: string, option: any, event?: ChartEvent, opts?: ResizeOpts): void {
        if (this.isDestroyed || !this.chart) {
            return;
        }
        if (!id || !option) {
            return;
        }
        this.chart.asyncInitChart(id, option, event, opts);
    }

    afterBlurDatePicker(event: any): void {
        const dates = event.target.value.split(' to '); // MHK NOTE: improvement needed
        if (dates && dates.length == 2) {
            this.datePickerError = false;
            const startDate = this.moment(dates[0], 'MM-DD-YYYY');
            const endDate = this.moment(dates[1], 'MM-DD-YYYY');
            if (!startDate.isValid() || !endDate.isValid()) {
                this.datePickerError = true;
                return;
            }
            if (endDate.isBefore(startDate)) {
                this.datePickerError = true;
                return;
            }
            if (endDate.isAfter(this.moment())) {
                this.datePickerError = true;
                return;
            }
            if (this.bll && this.bll.dateRange) {
                this.bll.dateRange.from = startDate.toISOString();
                this.bll.dateRange.to = endDate.toISOString();
            }
        }
    }

}
