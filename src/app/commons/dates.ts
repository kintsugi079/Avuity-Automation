export interface TimeRange {
    startTime: string;
    endTime: string;
}

export interface DateRange {
    from: string;
    to: string;
    label?: string;
}

export interface DatesSelection {
    startDate?: any;
    endDate?: any;
    label?: string;
}
