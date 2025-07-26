import { jsonIgnore } from 'json-ignore';
import { isUndefined } from '../../../../../utils/utils';
import { DateRange, DefaultDateRanges, getDateRangesByKeys } from '../dates';
import { Filter } from './filter';
import { FilterType } from './filter-type';

export class DateRangeFilter extends Filter {

    readonly type = FilterType.DateRange;

    ranges?: string[]; // predefined range options

    @jsonIgnore()
    _ranges: DateRange[] = [];

    @jsonIgnore()
    hideCalendars: boolean; // hide calendars and show only predefined range options

    @jsonIgnore()
    showRangeLabelOnInput: boolean; // show range label on input otherwise dates will be shown

    constructor(source?: any) {
        super(source);

        this.templateDrivenForm = true;

        if (!this.defaultValue) {
            this.defaultValue = { label: 'last-week' };
        }

        if (isUndefined(this.hideCalendars)) {
            this.hideCalendars = true;
        }

        if (isUndefined(this.showRangeLabelOnInput)) {
            this.showRangeLabelOnInput = true;
        }

        if (!this.ranges?.length) {
            this.ranges = DefaultDateRanges;
        }

        this.updateRanges();
    }

    updateRanges(): void {
        this._ranges = getDateRangesByKeys(this.ranges);
    }

    // without fallback date picker behaves inconsistent
    getSelection(value: { label: string }, useDefault?: boolean): DateRange | null {
        const ranges = this._ranges;
        const label = value?.label;
        const range = label && ranges.find(x => x.value == label);
        return range || (useDefault ? ranges[0] : null);
    }

    getLabel(value: { label: string }): string | null {
        const option = this.getSelection(value);
        return option?.name || null;
    }

    getKey(label: string): string | null {
        if (!label) return null;
        const option = this._ranges.find(x => x.name == label);
        return option?.value || null;
    }

}
