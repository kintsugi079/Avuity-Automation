import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({
    providedIn: 'root'
})
export class DayMonthTranslateService {

    constructor(private translate: TranslateService) { }

    translateMonth(month: Date | string): string {
        let monthName = '';
        switch (month) {
            case 'Jan':
                monthName = this.translate.instant('Date-picker.months.jan')
                break;
            case 'Feb':
                monthName = this.translate.instant('Date-picker.months.feb')
                break;
            case 'Mar':
                monthName = this.translate.instant('Date-picker.months.mar')
                break;
            case 'Apr':
                monthName = this.translate.instant('Date-picker.months.apr')
                break;
            case 'May':
                monthName = this.translate.instant('Date-picker.months.may')
                break;
            case 'Jun':
                monthName = this.translate.instant('Date-picker.months.jun')
                break;
            case 'Jul':
                monthName = this.translate.instant('Date-picker.months.jul')
                break;
            case 'Aug':
                monthName = this.translate.instant('Date-picker.months.aug')
                break;
            case 'Sep':
                monthName = this.translate.instant('Date-picker.months.sep')
                break;
            case 'Oct':
                monthName = this.translate.instant('Date-picker.months.oct')
                break;
            case 'Nov':
                monthName = this.translate.instant('Date-picker.months.nov')
                break;
            default:
                monthName = this.translate.instant('Date-picker.months.dec')
                break;
        }
        return monthName;
    }

    translateDay(day: Date | string): string {
        let dayName = ''
        switch (day) {
            case 'Sun':
                dayName = this.translate.instant('Date-picker.weekdays.sun')
                break;
            case 'Mon':
                dayName = this.translate.instant('Date-picker.weekdays.mon')
                break;
            case 'Tue':
                dayName = this.translate.instant('Date-picker.weekdays.tue')
                break;
            case 'Wed':
                dayName = this.translate.instant('Date-picker.weekdays.wed')
                break;
            case 'Thu':
                dayName = this.translate.instant('Date-picker.weekdays.thu')
                break;
            case 'Fri':
                dayName = this.translate.instant('Date-picker.weekdays.fri')
                break;
            default:
                dayName = this.translate.instant('Date-picker.weekdays.sat')
                break;
        }
        return dayName;
    }

}
