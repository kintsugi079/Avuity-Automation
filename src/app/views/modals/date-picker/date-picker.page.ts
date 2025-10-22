import { Component, DoCheck, Input, OnInit, ViewChild } from '@angular/core';
import { MatCalendar, MatCalendarCellClassFunction } from '@angular/material/datepicker';
import { PopoverController } from '@ionic/angular';
import { first } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { Organizer } from '../../../commons/organizer';
import { DeviceService } from '../../../services/device/device.service';
import { DatePickerBll } from './date-picker.bll';

@Component({
  standalone: false,
  selector: 'app-date-picker',
  templateUrl: './date-picker.page.html',
  styleUrls: ['./date-picker.page.scss'],
  providers: [DatePickerBll]
})
export class DatePickerPage extends BasePage implements OnInit, DoCheck {

  @ViewChild(MatCalendar) calendar!: MatCalendar<Date>;

  @Input() set floorId(value: string) {
    this.bll.floorId = value;
  }

  @Input() set timeZone(value: string) {
    this.bll.timeZone = value;
  }

  @Input() selectedDate: any;

  @Input() selectedDates: any[];

  @Input() selectedType: 'multi' | 'single';

  @Input() set bookingRestrictions(value: any) {
    this.bll.bookingRestrictions = value; // For logged in user
  }

  @Input() set organizer(value: Organizer) {
    this.bll.organizer = value;
  }

  @Input() set guest(value: Organizer) {
    this.bll.guest = value;
  }

  isLoading: boolean;

  isMobileDevice: boolean;

  private selectedMonth: number = new Date().getMonth() + 1;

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

  // private get month(): any {
  //   const event: any = {};
  //   const multi = this.isMultiSelect;
  //   event.preselected = !multi;
  //   const date = multi ? (this.selectedDates?.length ? this.selectedDates[0] : undefined) : this.selectedDate;
  //   const month = this.moment(date).month() + 1;
  //   event.newMonth = { months: month };
  //   return event;
  // }

  constructor(
    private popoverController: PopoverController,
    private device: DeviceService,
    public bll: DatePickerBll
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.initialValue = true;
    this.selectedDate = this.selectedDate ? this.moment(this.selectedDate).format('YYYY-MM-DD') : this.moment();

    // Initialize selectedDates array for multi-select
    if (this.isMultiSelect && !this.selectedDates) {
      this.selectedDates = [];
    }

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    // this.onMonthChanged(this.month);

    this.addSubscription(this.bll.selectedDate$.subscribe((date: any) => {
      if (this.isMultiSelect && !this.initialValue && this.selectedDates && this.selectedDates.length != date.length) {
        this.selectedDates = date;
      }
      if (this.initialValue) {
        this.initialValue = false;
      }
    }));

    this.addSubscription(this.bll.daysConfig$.subscribe((_date: any) => {
      if (this.calendar) {
        this.calendar.updateTodaysDate();
      }
    }));
  }

  ngDoCheck(): void {
    if (this.calendar) {
      const currentDate = this.calendar.activeDate;
      const currentMonth = this.moment(currentDate).month() + 1;
      if (!this.previousMonth || currentMonth !== this.previousMonth) {
        this.previousMonth = currentMonth;
        const event: any = {};
        event.preselected = !this.isMultiSelect;
        event.newMonth = { months: currentMonth };
        this.onMonthChanged(event);
      }
    }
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
      this.onChange(this.selectedDates);
    } else {
      this.selectedDate = this.moment(date).format('YYYY-MM-DD');
      this.onChange(this.selectedDate);
    }
    if (this.calendar) {
      this.calendar.updateTodaysDate();
    }
  }

  private onMonthChanged(event: any): void {
    const month = event?.newMonth?.months;
    if (month) {
      this.selectedMonth = month;
      this.bll.getDatesAvailability(this.selectedMonth, this.dateSelection, this.selectedType, event.preselected);
    }
  }

  onChange(event: any): void {
    this.addSubscription(this.bll.dates$.pipe(first()).subscribe((dates: any) => {
      this.dateSelection = event;
      this.bll.generateAndManageDatesConfig(dates, this.selectedMonth, event, this.selectedType);
    }), 'datesSub');
  }

  closePopover(isClose?: boolean): void {
    const data = isClose ? undefined : this.dateSelection;
    this.popoverController.dismiss(data);
  }

  // Date class function for mat-calendar
  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    // Only apply classes in month view
    if (view !== 'month') {
      return '';
    }
    const dateString = this.moment(cellDate).format('YYYY-MM-DD');

    if (this.isMultiSelect && this.selectedDates.some(selected => selected === dateString)) {
      return 'cal-selected';
    }
    return this.bll.dateClass(cellDate, view);
  };

}
