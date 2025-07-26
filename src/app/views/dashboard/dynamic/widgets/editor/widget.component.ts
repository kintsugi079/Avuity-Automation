import { Directive, Injector } from '@angular/core';
import { ChartService } from '../../../../../services/chart/chart.service';
import { baseUrl } from '../../../../../utils/utils';
import { FilterType } from '../../models/filters/filter-type';
import { Filters } from '../../models/filters/filters';
import { ViewComponent } from '../../views/editor/view.component';

@Directive({standalone:false})
export abstract class WidgetComponent extends ViewComponent {

    hovering: boolean;

    isLoading: boolean;

    showChart: boolean;

    private _chart: ChartService;
    get chart(): ChartService {
        if (!this._chart) {
            this._chart = this.injector.get(ChartService);
        }
        return this._chart;
    }

    get title(): string {
        return this.config.title;
    }

    get titleColor(): string {
        return this.config.titleColor;
    }

    get subtitleColor(): string {
        return this.config.subtitleColor;
    }

    get showPageLink(): boolean {
        return this.config.showPageLink;
    }

    get pageUrl(): string {
        return `${baseUrl}/${this.config.pageUrl}`;
    }

    get canvasId(): string {
        return `chart-${this.configId}`;
    }

    get canvasHeight(): string {
        return this.config.canvasHeight;
    }

    get chartTitileColor(): string {
        return this.config.chartTitileColor;
    }

    get filters(): Filters | undefined {
        return this.config.filters;
    }

    get showFilters(): boolean {
        return this.config.showFilters;
    }

    constructor(protected injector: Injector) {
        super(injector);
    }

    onMouseEnter(): void {
        this.hovering = true;
    }

    onMouseLeave(): void {
        this.hovering = false;
    }

    initChart(option: any): void {
        this.showChart = true;
        this.chart.asyncInitChart(this.canvasId, option);
    }

    getPageUrl(): string {
        let url = this.pageUrl;
        const filters = this.filters.fields.filter(x => x.visible && x.defaultValue);
        const length = filters.length;
        if (!length) {
            return url;
        }
        url = `${url}?`;
        const bll = this['bll'];
        for (let i = 0; i < length; i++) {
            const filter = filters[i];
            const value = filter.defaultValue;
            const type = filter.type;
            switch (type) {
                case FilterType.Location:
                    url = `${url}&location=${value}`;
                    break;
                case FilterType.Building:
                    url = `${url}&building=${value}`;
                    break;
                case FilterType.Floor:
                    url = `${url}&floor=${value}`;
                    break;
                case FilterType.DateRange:
                    const startDate = this.moment(bll.dateRange.from).format('YYYY-MM-DD');
                    const endDate = this.moment(bll.dateRange.to).format('YYYY-MM-DD');
                    url = `${url}&startDate=${startDate}&endDate=${endDate}`;
                    break;
                case FilterType.TimeRange:
                    const startTime = this.moment(bll.startTime, 'hh:mm a').format('hh:mm A');
                    const endTime = this.moment(bll.endTime, 'hh:mm a').format('hh:mm A');
                    url = `${url}&startTime=${startTime}&endTime=${endTime}`;
                    break;
                case FilterType.Weekdays:
                    url = `${url}&weekdays=${bll.weekdays}`;
                    break;
                default:
                    break;
            }
        }
        return url.replace('?&', '?');
    }

}
