import { Injector } from '@angular/core';
import { Moment } from 'moment-timezone';
import { BaseService } from './base.service';
import { IBll } from './bll';
import { DateRange, DatesSelection, TimeRange } from './dates';
import { Weekday } from './days';

const WEEK_DAYS = ['0', '1', '2', '3', '4'];

export abstract class BaseBll extends BaseService implements IBll {

    readonly isCustomDate: (date: any) => any; // date picker

    dateSelection: DatesSelection; // date picker

    dateRange: DateRange; // date picker

    weekdayList: Weekday[];

    weekdays: string[];

    dayCount: number; // time picker

    startTime: string; // time picker

    endTime: string; // time picker

    dateChanged: boolean; // date picker

    timeChanged: boolean; // time picker

    dateError: boolean; // date picker

    timeError: boolean; // time picker

    get timeRange(): TimeRange {
        const { startTime, endTime } = this;
        return { startTime, endTime } as TimeRange;
    }

    constructor(protected injector: Injector) {
        super(injector);

        this.initDates();
        this.initTimes();

        this.weekdayList = this.getWeekdayList();
        this.weekdays = this.getWeekdays();

        this.dateRange = Object.assign(
            {},
            {
                from: this.dayjs().subtract(1, 'weeks').startOf('week').toString(),
                to: this.dayjs().subtract(1, 'weeks').endOf('week').toString()
            }
        );

        this.isCustomDate = (date: any) => {
            const weekdays = [];
            if (!this.weekdays.includes('0')) weekdays.push(1);
            if (!this.weekdays.includes('1')) weekdays.push(2);
            if (!this.weekdays.includes('2')) weekdays.push(3);
            if (!this.weekdays.includes('3')) weekdays.push(4);
            if (!this.weekdays.includes('4')) weekdays.push(5);
            if (!this.weekdays.includes('5')) weekdays.push(6);
            if (!this.weekdays.includes('6')) weekdays.push(0);
            return (
                weekdays.includes(date.day()) || date.isAfter(this.dayjs())
            ) ? 'disable-date' : false;
        };
    }

    initDates(): void {
        this.dateSelection = {
            startDate: this.dayjs().subtract(1, 'weeks').startOf('week'),
            endDate: this.dayjs().subtract(1, 'weeks').endOf('week')
        };
    }

    getWeekdays(): string[] {
        return [...WEEK_DAYS];
    }

    getWeekdayList(): Weekday[] {
        return [
            { label: 'Sun', value: '6' },
            { label: 'Mon', value: '0' },
            { label: 'Tue', value: '1' },
            { label: 'Wed', value: '2' },
            { label: 'Thu', value: '3' },
            { label: 'Fri', value: '4' },
            { label: 'Sat', value: '5' }
        ];
    }

    // time picker
    initTimes(): void {
        this.startTime = this.moment().set('hour', 8).set('minute', 0).format('hh:mm A');
        this.endTime = this.moment().set('hour', 17).set('minute', 0).format('hh:mm A');
    }

    // time picker
    timeChange(): void {
        const startTime = this.moment(this.startTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss');
        const endTime = this.moment(this.endTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss');
        this.timeError = this.moment(startTime).isAfter(endTime);
    }

    // date picker
    getDaysBetweenDates(startDate: string | Moment, endDate: string | Moment): string[] {
        const start = this.moment(startDate);
        const end = this.moment(endDate);
        const dates = [];
        while (start.isSameOrBefore(end)) {
            const weekday = this.weekdayList.find(day => day.label == start.format('ddd')).value;
            dates.push(weekday);
            start.add(1, 'days');
        }
        return dates;
    }

    // date picker
    onDatesSelectionError(error: boolean): void {
        this.dateError = error;
    }

    onWeekdaySelectionError(error: boolean): void {
        this.dateError = error;
    }

    private checkWeekdaysWithinDateRange(): void {
        const count = this.getDayCount();
        this.dateError = count == 0;
        if (this.dateError) {
            const message: string = 'Please include a weekday selection that is included in your date selection';
            this.toast.showSnackbar(message);
        }
    }

    daysCountFn(): void {
        this.dayCount = this.getDayCount();
    }

    private getDayCount(): number {
        const list = this.getDaysBetweenDates(this.dateRange.from, this.dateRange.to);
        const days = list.filter(x => this.weekdays.includes(x));
        return days.length;
    }

    weekdaysToggles(day: any): void {
        const i = this.weekdays.indexOf(day.value);
        if (i > -1) {
            this.weekdays.splice(i, 1);
            this.dateError = this.weekdays.length == 0;
            if (this.dateError) {
                this.toast.showSnackbar('Weekday selection is required.');
                return;
            }
        } else {
            this.weekdays.push(day.value);
        }
        this.checkWeekdaysWithinDateRange();
    }

    appendFilters(url: string, params: any): string {
        if (!params) {
            return url;
        }
        const args = Object.entries(params);
        for (const [key, value] of args) {
            if (!value) continue;
            if (key == 'filters') {
                const filters = Object.entries(value);
                for (const [k, v] of filters) {
                    if (!v) continue;
                    const sep = url.endsWith('?') ? '' : '&';
                    url = `${url}${sep}${k}=${encodeURIComponent(v)}`;
                }
            } else {
                const sep = url.endsWith('?') ? '' : '&';
                url = `${url}${sep}${key}=${value}`;
            }
        }
        return url;
    }

}
