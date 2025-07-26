import { Injector } from '@angular/core';
import { BaseBll } from '../../../commons/base.bll';
import { Weekday } from '../../../commons/days';

const WEEK_DAYS = ['1', '2', '3', '4', '5'];

export abstract class BaseAlertBll extends BaseBll {

    constructor(protected injector: Injector) {
        super(injector);
    }

    getWeekdays(): string[] {
        return [...WEEK_DAYS];
    }

    // 1-based weekday list
    getWeekdayList(): Weekday[] {
        return [
            { label: 'Sun', value: '7' },
            { label: 'Mon', value: '1' },
            { label: 'Tue', value: '2' },
            { label: 'Wed', value: '3' },
            { label: 'Thu', value: '4' },
            { label: 'Fri', value: '5' },
            { label: 'Sat', value: '6' }
        ];
    }

}
