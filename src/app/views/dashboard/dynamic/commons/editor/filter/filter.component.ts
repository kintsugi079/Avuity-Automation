import { Component, Injector, Input, OnInit } from '@angular/core';
import { Base } from '../../../../../../commons/base';
import { DatesSelection } from '../../../../../../commons/dates';
import { EditorService } from '../../../../../../views/editor/services/editor.service';
import { DateRangeFilter } from '../../../models/filters/date-range-filter';
import { Filter, TimeRangeFilter } from '../../../models/filters/filter';
import { FilterType } from '../../../models/filters/filter-type';

@Component({
    standalone: false,
    selector: 'filter',
    templateUrl: './filter.component.html'
})
export class FilterComponent extends Base implements OnInit {

    @Input() filter: Filter;

    @Input() bll!: any; // IWidgetBll;

    Filter = FilterType;

    dateRanges: { [key: string]: any[] }; // date picker

    private _editor: EditorService;
    get editor(): EditorService {
        if (!this._editor) {
            this._editor = this.injector.get(EditorService);
        }
        return this._editor;
    }

    get type(): string {
        return this.filter.type;
    }

    get multiple(): boolean {
        return this.filter.multiple;
    }

    get required(): boolean {
        return this.filter.required;
    }

    get dateRangeFilter(): DateRangeFilter {
        return this.filter as DateRangeFilter;
    }

    get timeRangeFilter(): TimeRangeFilter {
        return this.filter as TimeRangeFilter;
    }

    constructor(protected injector: Injector) {
        super();
    }

    ngOnInit(): void {
        if (this.type == FilterType.DateRange) {
            this.initDates();

            this.addSubscription(this.editor.event.updateFilters$.subscribe((key: string) => {
                if (key == 'ranges') {
                    this.initDates();
                }
            }));
        }
    }

    private initDates(): void {
        this.dateRanges = {};
        const df = this.dateRangeFilter;
        const ranges = df._ranges;
        const length = ranges.length;
        for (let i = 0; i < length; i++) {
            const r = ranges[i];
            this.dateRanges[r.name] = [r.startDate, r.endDate];
        }
        const range = df.defaultValue;
        const selection = df.getSelection(range, true);
        this.bll.dateSelection = {
            startDate: selection.startDate,
            endDate: selection.endDate,
            label: selection.name
        } as DatesSelection;
    }

    private onChange(event: any): void {
        this.filter.defaultValue = event;
        this.editor.emitFiltersUpdated(this.type);
    }

    onLocationChange(event: any): void {
        this.bll.onLocationChange(event);
        this.onChange(event);
    }

    onBuildingChange(event: any): void {
        this.bll.onBuildingChange(event);
        this.onChange(event);
    }

    onFloorChange(event: any): void {
        this.bll.onFloorChange(event);
        this.onChange(event);
    }

}
