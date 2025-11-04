import { BasePage } from '../../commons/base.page';
import { IBll } from '../../commons/bll';
import { ChartEvent } from '../../commons/events/chart.event';
import { ChartService } from '../../services/chart/chart.service';

interface ResizeOpts {
    width?: number | 'auto';
    height?: number | 'auto';
}

export abstract class BaseReport extends BasePage {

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

}
