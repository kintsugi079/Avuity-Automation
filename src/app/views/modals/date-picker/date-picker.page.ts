import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, DoCheck, Input, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material/core';
import { MatCalendar, MatCalendarCellClassFunction, MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { IonicModule, PopoverController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { BasePage } from '../../../commons/base.page';
import { Organizer } from '../../../commons/organizer';
import { DeviceService } from '../../../services/device/device.service';
import { LocalizedDateAdapter } from '../../../services/i18n/localized-date-adapter';
import { CustomMatDatepickerIntl, DATE_FORMATS } from '../../../services/i18n/mat-datepicker-intl.service';
import { DatePickerBll } from './date-picker.bll';

@Component({
  standalone: true,
  selector: 'app-date-picker',
  templateUrl: './date-picker.page.html',
  styleUrls: ['./date-picker.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    TranslateModule,
    MatDatepickerModule
  ],
  providers: [
    {
      provide: DateAdapter,
      useClass: LocalizedDateAdapter
    },
    {
      provide: MAT_DATE_FORMATS,
      useValue: DATE_FORMATS
    },
    {
      provide: MatDatepickerIntl,
      useClass: CustomMatDatepickerIntl
    },
    DatePickerBll
  ]
})
export class DatePickerPage extends BasePage implements OnInit, AfterViewInit, DoCheck {

  @ViewChild(MatCalendar) calendar!: MatCalendar<Date>;

  @Input() floorId: string;

  @Input() set timeZone(value: string) {
    this.bll.timeZone = value;
  }

  @Input() selectedDate: any;

  @Input() selectedDates: any[];

  @Input() selectedType: 'multi' | 'single';

  @Input() set organizer(value: Organizer) {
    this.bll.organizer = value;
  }

  @Input() set guest(value: Organizer) {
    this.bll.guest = value;
  }

  isLoading: boolean = true;

  isMobileDevice: boolean;

  private previousMonth: number = 0;

  private initialValue: boolean;

  get isMultiSelect(): boolean {
    return this.selectedType == 'multi';
  }

  get dateSelection(): any {
    return this.isMultiSelect ? this.selectedDates : this.selectedDate;
  }

  set dateSelection(dates: any) {
    this.isMultiSelect ? (this.selectedDates = dates) : (this.selectedDate = dates);
  }

  constructor(
    public bll: DatePickerBll,
    private device: DeviceService,
    private popoverController: PopoverController
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.initialValue = true;

    // Initialize selectedDates array for multi-select
    if (this.isMultiSelect) {
      if (!this.selectedDates) {
        this.selectedDates = [];
      }
    } else {
      this.selectedDate = this.selectedDate ? this.moment(this.selectedDate) : this.moment();
    }

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.addSubscription(this.bll.selectedDate$.subscribe((date: any) => {
      if (this.isMultiSelect && !this.initialValue && this.selectedDates?.length != date.length) {
        this.selectedDates = date;
      }
      if (this.initialValue) {
        this.initialValue = false;
      }
      this.updateCalendar();
    }));

    this.addSubscription(this.bll.daysConfig$.subscribe((_date: any) => {
      this.updateCalendar();
    }));
  }

  ngAfterViewInit(): void {
    const date = this.isMultiSelect ? this.selectedDates[0] : this.selectedDate;
    this.calendar.activeDate = this.moment(date).toDate();
  }

  ngDoCheck(): void {
    if (this.calendar) {
      const currentMonth = this.calendar.activeDate.getMonth() + 1;
      if (!this.previousMonth || currentMonth != this.previousMonth) {
        this.previousMonth = currentMonth;
        const event: any = {};
        event.preselected = !this.isMultiSelect;
        event.newMonth = { months: currentMonth };
        this.onMonthChanged(event);
      }
    }
  }

  private async onMonthChanged(event: any): Promise<void> {
    const month = event.newMonth.months;
    await this.bll.getDatesAvailability(this.floorId, month, this.dateSelection, this.selectedType, event.preselected);
    this.calendar.currentView = 'month';
    this.updateCalendar();
  }

  private updateCalendar(): void {
    this.calendar.updateTodaysDate();
  }

  onDateClick(date: any): void {
    if (this.isMultiSelect) {
      // Toggle date in selectedDates
      const dateStr = this.moment(date).format('YYYY-MM-DD');
      if (!this.selectedDates) {
        this.selectedDates = [];
      }
      const idx = this.selectedDates.indexOf(dateStr);
      if (idx > -1) {
        this.selectedDates.splice(idx, 1);
      } else {
        this.selectedDates.push(dateStr);
      }
    } else {
      this.selectedDate = date;
    }
    this.updateCalendar();
  }

  onViewChanged(view: 'month' | 'year' | 'multi-year'): void {
    if (view != 'month') {
      // force it back to year view
      this.calendar.currentView = 'year';
    }
  }

  closePopover(isClose?: boolean): void {
    const data = isClose ? undefined : this.dateSelection;
    this.popoverController.dismiss(data);
  }

  // Date class function for mat-calendar
  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    // Only apply classes in month view
    if (view != 'month') {
      return '';
    }

    const tz = this.bll.timeZone;
    const dateString = this.moment(cellDate).tz(tz).format('YYYY-MM-DD');

    if (this.isMultiSelect && this.selectedDates.some(selected => this.moment(selected).tz(tz).format('YYYY-MM-DD') == dateString)) {
      return 'cal-selected';
    } else if (this.selectedDate && this.moment(this.selectedDate).tz(tz).format('YYYY-MM-DD') == dateString) {
      return this.bll.dateClass(cellDate, view) || 'cal-selected';
    }

    return this.bll.dateClass(cellDate, view);
  };

}
