import { Injectable, inject } from '@angular/core';
import { NativeDateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { I18nService } from './i18n.service';
import { TranslateService } from '@ngx-translate/core';

@Injectable()
export class LocalizedDateAdapter extends NativeDateAdapter {
  private i18n = inject(I18nService);
  private translate = inject(TranslateService);

  constructor() {
    const providedLocale = inject(MAT_DATE_LOCALE, { optional: true }) as string | null;
    // Initialize with provided token or current i18n locale
    super(providedLocale || 'en-US');
    super.setLocale(this.i18n.getLocale());
    // Update on locale changes from I18nService
    this.i18n.locale$.subscribe((locale) => {
      super.setLocale(locale || 'en-US');
    });
  }

  private t(key: string): string {
    const value = this.translate.instant(key);
    return value && value !== key ? value : key;
  }

  override getMonthNames(style: 'long' | 'short' | 'narrow'): string[] {

    const monthsLong = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const monthsShort = [
      this.t('Date-picker.months.jan'), this.t('Date-picker.months.feb'), this.t('Date-picker.months.mar'), this.t('Date-picker.months.apr'), 
      this.t('Date-picker.months.may'), this.t('Date-picker.months.jun'), this.t('Date-picker.months.jul'),this.t('Date-picker.months.aug'), 
      this.t('Date-picker.months.sep'), this.t('Date-picker.months.oct'), this.t('Date-picker.months.nov'), this.t('Date-picker.months.dec')
    ];

    switch (style) {
      case 'long':
        return monthsLong;
      case 'short':
        return monthsShort;
      case 'narrow':
        return monthsShort.map(m => m.charAt(0));
      default:
        return monthsLong;
    }
  }
  
  override getDayOfWeekNames(style: 'long' | 'short' | 'narrow'): string[] {
    const daysLong = [
      this.t('Date-picker.weekdays.sunday'), this.t('Date-picker.weekdays.monday'), this.t('Date-picker.weekdays.tuesday'), this.t('Date-picker.weekdays.wednesday'),
      this.t('Date-picker.weekdays.thursday'), this.t('Date-picker.weekdays.friday'), this.t('Date-picker.weekdays.saturday')
    ];

    const daysShort = [
      this.t('Date-picker.weekdays.sun'), this.t('Date-picker.weekdays.mon'), this.t('Date-picker.weekdays.tue'), this.t('Date-picker.weekdays.wed'),
      this.t('Date-picker.weekdays.thu'), this.t('Date-picker.weekdays.fri'), this.t('Date-picker.weekdays.sat')
    ];

    switch (style) {
      case 'long':
        return daysLong;
      case 'short':
        return daysShort;
      case 'narrow':
        return daysShort.map(d => d.charAt(0));
      default:
        return daysLong;
    }
  }
}