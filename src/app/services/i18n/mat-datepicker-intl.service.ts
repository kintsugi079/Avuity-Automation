import { Injectable } from '@angular/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';
import { TranslateService } from '@ngx-translate/core';
import { I18nService } from './i18n.service';

export const DATE_FORMATS = {
  parse: {
   dateInput: null
  },
  display: {
    dateInput: { year: 'numeric', month: 'numeric', day: 'numeric' },
    monthYearLabel: { year: 'numeric', month: 'short' },
    dateA11yLabel: { year: 'numeric', month: 'long', day: 'numeric' },
    monthYearA11yLabel: { year: 'numeric', month: 'long' },
  },
};

@Injectable({ providedIn: 'root' })
export class CustomMatDatepickerIntl extends MatDatepickerIntl {
  constructor(private translate: TranslateService, private i18n: I18nService) {
    super();
    this.updateLabels();
    // Re-translate labels when locale changes via I18nService
    this.i18n.locale$.subscribe(() => {
      this.updateLabels();
      this.changes.next();
    });
  }

  private updateLabels(): void {
    this.nextMonthLabel = this.t('Date-picker.next-month');
    this.prevMonthLabel = this.t('Date-picker.previous-month');
    this.nextYearLabel = this.t('Date-picker.next-year');
    this.prevYearLabel = this.t('Date-picker.previous-year');
  }

  private t(key: string): string {
    const value = this.translate.instant(key);
    return value && value !== key ? value : key;
  }
}