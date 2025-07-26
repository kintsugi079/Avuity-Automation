import { jsonIgnore } from 'json-ignore';
import { Initializer } from '../../../../../commons/initializer';
import { isUndefined } from '../../../../../utils/utils';
import { FilterType } from './filter-type';

export interface FilterInfo {
    label: string;
    allText: string;
    listKey: string;
    valueKey: string;
    labelKey: string;
}

export abstract class Filter extends Initializer {

    abstract readonly type: FilterType | string;

    visible?: boolean; // default true, if true show filter's value in widget, otherwsie don't show

    primary?: boolean; // if true show as info text otherwise show as info dots

    multiple?: boolean;

    defaultValue?: any;

    required?: boolean;

    @jsonIgnore()
    templateDrivenForm?: boolean;

    get createForm(): boolean {
        return !this.templateDrivenForm;
    }

    constructor(source?: any) {
        super(source);

        // Backward compat
        const _showInfo = this['showInfo'];
        if (!isUndefined(_showInfo)) {
            this.visible = _showInfo;
            delete this['showInfo'];
        } else if (isUndefined(this.visible)) {
            this.visible = true;
        }
    }

}

export class LocationFilter extends Filter {

    readonly type = FilterType.Location;

    @jsonIgnore()
    readonly keys: FilterInfo = {
        label: 'Locations',
        allText: 'All Locations',
        listKey: 'locations',
        valueKey: 'locationId',
        labelKey: 'locationName'
    };

    constructor(source?: any) {
        super(source);

        if (isUndefined(this.primary)) {
            this.primary = true;
        }

        if (this.multiple && isUndefined(this.required)) {
            this.required = true;
        }
    }

}

export class BuildingFilter extends Filter {

    readonly type = FilterType.Building;

    @jsonIgnore()
    readonly keys: FilterInfo = {
        label: 'Buildings',
        allText: 'All Buildings',
        listKey: 'buildings',
        valueKey: 'buildingId',
        labelKey: 'buildingName'
    };

    constructor(source?: any) {
        super(source);

        if (this.multiple && isUndefined(this.required)) {
            this.required = true;
        }
    }

}

export class FloorFilter extends Filter {

    readonly type = FilterType.Floor;

    @jsonIgnore()
    readonly keys: FilterInfo = {
        label: 'Floors',
        allText: 'All Floors',
        listKey: 'floors',
        valueKey: 'floorId',
        labelKey: 'floorName'
    };

    constructor(source?: any) {
        super(source);

        if (isUndefined(this.multiple)) {
            this.multiple = true;
        }

        if (this.multiple && isUndefined(this.required)) {
            this.required = true;
        }
    }

}

export class TimeRangeFilter extends Filter {

    readonly type = FilterType.TimeRange;

    timeGap: number;

    constructor(source?: any) {
        super(source);

        this.templateDrivenForm = true;

        if (isUndefined(this.timeGap)) {
            this.timeGap = 60;
        }
    }

}

export class WeekdaysFilter extends Filter {

    readonly type = FilterType.Weekdays;

    constructor(source?: any) {
        super(source);
    }

}

export class AreaCategoryFilter extends Filter {

    readonly type = FilterType.AreaCategory;

    constructor(source?: any) {
        super(source);

        if (isUndefined(this.multiple)) {
            this.multiple = true;
        }
    }

}

export class AreaTypeFilter extends Filter {

    readonly type = FilterType.AreaType;

    constructor(source?: any) {
        super(source);

        if (isUndefined(this.multiple)) {
            this.multiple = true;
        }
    }

}
