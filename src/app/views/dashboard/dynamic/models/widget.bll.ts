import { FormControl, FormGroup } from '@angular/forms';
import { Observable } from 'rxjs';
import { DateRange, DatesSelection, TimeRange } from '../../../../commons/dates';
import { Weekday } from '../../../../commons/days';

export interface IWidgetBll {

    form: FormGroup | null;

    locations: any[];

    buildings: any[];

    floors: any[];

    locationSelection: any; // string | string[] location id(s)

    buildingSelection: any; // string | string[] building id(s)

    floorSelection: any; // string | string[] floor id(s)

    assets$?: Observable<boolean>; // assets loaded

    readonly isCustomDate: (date: any) => any; // date picker

    dateSelection?: DatesSelection; // date picker

    dateRange: DateRange; // date picker

    timeRange: TimeRange;

    weekdayList: Weekday[];

    weekdays: string[];

    dateChanged: boolean; // date picker

    timeChanged: boolean; // time picker

    dateError: boolean; // date picker

    timeError: boolean; // time picker

    setForm(form: FormGroup): void;

    getControl(key: string): FormControl;

    get(key: string): any;

    onLocationChange(value: any): void;

    onBuildingChange(value: any): void;

    onFloorChange(value: any): void;

    onDatesSelect(event: any): void;

    onTimesSelect(event: any): void;

    onWeekdaySelectionChange(event: any): void;

    onWeekdaySelectionError(error: boolean): void;

}
