import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import localeData from 'dayjs/plugin/localeData';

// Extend dayjs with the plugins
dayjs.extend(utc);
dayjs.extend(localeData);
import { Option, OptionGroup } from '../../../../views/shared/models/options';

export interface DateRange {
    value: string; // key
    name?: string; // label
    startDate?: any;
    endDate?: any;
}

export const DefaultDateRanges: string[] = [
    'last-week',
    'this-month',
    'last-month',
    'last-3-month',
    'last-7-days',
    'last-30-days'
];


// All predefined date ranges
const DateRanges: DateRange[] = [
    {
        value: 'today',
        name: 'Today',
        startDate: dayjs(),
        endDate: dayjs()
    },
    {
        value: 'yesterday',
        name: 'Yesterday',
        startDate: dayjs().subtract(1, 'days'),
        endDate: dayjs().subtract(1, 'days')
    },
    {
        value: 'this-week',
        name: 'This week',
        startDate: dayjs().startOf('week'),
        endDate: dayjs().subtract(1, 'days')
    },
    {
        value: 'this-month',
        name: 'This month',
        startDate: dayjs().startOf('month'),
        endDate: dayjs().subtract(1, 'days')
    },
    {
        value: 'last-week', // default selection
        name: 'Last week',
        startDate: dayjs().subtract(1, 'weeks').startOf('week'),
        endDate: dayjs().subtract(1, 'weeks').endOf('week')
    },
    {
        value: 'last-month',
        name: 'Last month',
        startDate: dayjs().subtract(1, 'month').startOf('month'),
        endDate: dayjs().subtract(1, 'month').endOf('month')
    },
    {
        value: 'last-3-months',
        name: 'Last 3 months',
        startDate: dayjs().subtract(3, 'month').startOf('month'),
        endDate: dayjs().subtract(1, 'month').endOf('month')
    },
    {
        value: 'last-3-days',
        name: 'Last 3 days',
        startDate: dayjs().subtract(3, 'days'),
        endDate: dayjs().subtract(1, 'days')
    },
    {
        value: 'last-7-days',
        name: 'Last 7 days',
        startDate: dayjs().subtract(7, 'days'),
        endDate: dayjs().subtract(1, 'days')
    },
    {
        value: 'last-10-days',
        name: 'Last 10 days',
        startDate: dayjs().subtract(10, 'days'),
        endDate: dayjs().subtract(1, 'days')
    },
    {
        value: 'last-15-days',
        name: 'Last 15 days',
        startDate: dayjs().subtract(15, 'days'),
        endDate: dayjs().subtract(1, 'days')
    },
    {
        value: 'last-30-days',
        name: 'Last 30 days',
        startDate: dayjs().subtract(30, 'days'),
        endDate: dayjs().subtract(1, 'days')
    },
    {
        value: 'last-60-days',
        name: 'Last 60 days',
        startDate: dayjs().subtract(60, 'days'),
        endDate: dayjs().subtract(1, 'days')
    },
    {
        value: 'last-90-days',
        name: 'Last 90 days',
        startDate: dayjs().subtract(90, 'days'),
        endDate: dayjs().subtract(1, 'days')
    }
];

export function getDateRangesByKeys(keys: string[]): DateRange[] {
    return keys ? DateRanges.filter(x => keys.includes(x.value)) : [];
}

export function getDateRanges(): DateRange[] {
    return DateRanges;
}

export function getDateRangeGroups(): OptionGroup[] {
    const group: OptionGroup = { name: '', options: [] };
    const ranges = DateRanges;
    const length = ranges.length;
    for (let i = 0; i < length; i++) {
        const range = ranges[i];
        group.options.push(range as Option);
    }
    return [group];
}
