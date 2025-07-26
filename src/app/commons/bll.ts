import { DateRange } from './dates';

export interface IBll {

    startTime: string; // time picker

    endTime: string; // time picker

    dateRange: DateRange; // date picker

    timeChange(): void;

}
