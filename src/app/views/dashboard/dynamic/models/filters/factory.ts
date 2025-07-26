import { DateRangeFilter } from './date-range-filter';
import {
    AreaCategoryFilter,
    AreaTypeFilter,
    BuildingFilter,
    Filter,
    FloorFilter,
    LocationFilter,
    TimeRangeFilter,
    WeekdaysFilter
} from './filter';
import { FilterType } from './filter-type';

export { };

declare module './filter' {
    interface Filter {
        create<T>(source?: any): T;
    }
}

export function createFilter(source: any): Filter {
    const type = source.type as FilterType;
    switch (type) {
        case FilterType.Location:
            return new LocationFilter(source);
        case FilterType.Building:
            return new BuildingFilter(source);
        case FilterType.Floor:
            return new FloorFilter(source);
        case FilterType.DateRange:
            return new DateRangeFilter(source);
        case FilterType.TimeRange:
            return new TimeRangeFilter(source);
        case FilterType.Weekdays:
            return new WeekdaysFilter(source);
        case FilterType.AreaCategory:
            return new AreaCategoryFilter(source);
        case FilterType.AreaType:
            return new AreaTypeFilter(source);
        default:
            throw new Error(`'${type}' not allowed as layout.`);
    }
}
