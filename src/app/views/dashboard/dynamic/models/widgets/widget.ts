import { isUndefined } from '../../../../../utils/utils';
import { Filters } from '../filters/filters';
import { View } from '../views/view';

export abstract class Widget extends View {

    title: string;

    titleColor: string;

    subtitleColor: string;

    showPageLink: boolean;

    showFilters: boolean;

    filters: Filters;

    pageUrl: string;

    canvasHeight: string; // chart canvas height

    chartTitileColor: string;

    abstract get defaultFilters(): any;

    constructor(source?: any) {
        super(source);

        if (!this.titleColor) {
            this.titleColor = '#333333';
        }

        if (!this.subtitleColor) {
            this.subtitleColor = '#334155';
        }

        if (!this.chartTitileColor) {
            this.chartTitileColor = '#666666';
        }

        if (isUndefined(this.width)) {
            this.width = '100%'; // default full width
        }

        if (!this.canvasHeight) {
            this.canvasHeight = '250px'; // default 250px
        }

        if (isUndefined(this.showFilters)) {
            this.showFilters = true;
        }

        const filters = source?.filters || this['defaultFilters'];
        this.filters = new Filters(filters);
    }

}
