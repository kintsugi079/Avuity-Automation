import dayjs from 'dayjs';
import localeData from 'dayjs/plugin/localeData';
import utc from 'dayjs/plugin/utc';
import moment, { Duration, Moment } from 'moment-timezone';
import { Base } from './base';

// Extend dayjs with the plugins
dayjs.extend(utc);
dayjs.extend(localeData);

export abstract class BaseMoment extends Base {

    protected _moment = moment;

    get zoneName(): string {
        return moment.tz.guess();
    }

    constructor() {
        super();
    }

    moment(date?: any, format?: moment.MomentFormatSpecification): Moment {
        const m = date ? moment(date, format) : moment();
        if (!m.isValid()) {
            console.warn('Date format missing or invalid date format', m);
        }
        return m;
    }

    utcToLocal(time: any, tz?: string): Moment {
        if (tz) {
            return moment.utc(time).tz(tz);
        } else {
            return moment.utc(time).local();
        }
    }

    momentDuration(inp?: number): Duration {
        return moment.duration(inp);
    }

    momentMax(moments: Moment[]): Moment {
        return moment.max(moments);
    }

    momentMin(moments: Moment[]): Moment {
        return moment.min(moments);
    }

    dayjs(date?: dayjs.ConfigType): dayjs.Dayjs {
        return dayjs(date);
    }

}
