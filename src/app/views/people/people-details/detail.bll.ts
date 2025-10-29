import { Injectable, Injector } from '@angular/core';
import { MatCalendarCellClassFunction } from '@angular/material/datepicker';
import { TranslateService } from '@ngx-translate/core';
import { BehaviorSubject, lastValueFrom, Observable, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { DetailChangeService } from './detail-change.service';

@Injectable()
export class DetailBll extends BaseBll {

  userId: any;
  date;
  endDate;
  type: 'string';
  bookings = [];
  bookingsList = [];
  bookingsNotFound = false;
  _daysConfig = [];
  dayName: string[] = [];
  monthName: string[] = [];

  monthPickerFormat = [
    'Date-picker.months.jan',
    'Date-picker.months.feb',
    'Date-picker.months.mar',
    'Date-picker.months.apr',
    'Date-picker.months.may',
    'Date-picker.months.jun',
    'Date-picker.months.jul',
    'Date-picker.months.aug',
    'Date-picker.months.sep',
    'Date-picker.months.oct',
    'Date-picker.months.nov',
    'Date-picker.months.dec'
  ];

  peopleDetail: {
    UserId: string,
    username: string | undefined | null,
    firstName: string,
    lastName: string,
    email: string,
    followStatus: string[] | null,
    picture: string | undefined | null,
    department: string | undefined | null
    location: string | undefined | null
  };

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    injector: Injector,
    private translate: TranslateService,
    private detailChangeService: DetailChangeService
  ) {
    super(injector);
    this.initData();
  }

  public initData(): void {
    this.date = this.moment().format("YYYY-MM-DD");
    this.endDate = this.moment(this.date, "YYYY-MM-DD").add(30, 'd').toDate();
  }

  public async getPeopleDetail(userId: string) {
    await this.translateMonths()
    this.isLoading.next(true);
    const url: string = `user/user-profile?UserId=${userId}`;
    this.userId = userId;
    this.api.get(url).pipe(take(1)).subscribe((res: any) => {
      this.peopleDetail = null;
      this.peopleDetail = res.profile;
      this.isLoading.next(false);
    });
  }

  async followRequest(requestType, id) {
    this.isLoading.next(true);
    // requestType must belong to the set [send|request|accept|stop]
    const formData = new FormData();
    formData.append('UserId', id);
    let url: string = `user/follow-request?action=${requestType}`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      // create an empty followStatus array if there is none
      if (this.peopleDetail.followStatus === null) {
        this.peopleDetail.followStatus = [];
      }

      if (requestType === 'send') {
        this.peopleDetail.followStatus.push('request_sent');
      }
      else if (requestType === 'accept') {
        this.peopleDetail.followStatus = this.peopleDetail.followStatus.filter(
          (status) => (status !== 'request_received')
        );
        // this.peopleDetail.followStatus.push('remove_follower');
        this.peopleDetail.followStatus.push('follower');
      }
      else if (requestType === 'reject') {
        this.peopleDetail.followStatus = this.peopleDetail.followStatus.filter((status) => (status !== 'request_received'));
      }
      else if (requestType === 'stop') {
        this.peopleDetail.followStatus = this.peopleDetail.followStatus.filter((status) => (status !== 'following'));
      }
      else if (requestType === 'remove') {
        this.peopleDetail.followStatus = this.peopleDetail.followStatus.filter((status) => (status !== 'follower'));
      }
      this.isLoading.next(false);
      this.detailChangeService.followStatusChangedSubject.next(1);
    })
  }

  async getBookings(timeZone: string, start: string, end: string) {
    this.isLoading.next(true);
    let url: string = `community/get-bookings?UserId=${this.userId}&start=${start}&end=${end}&timeZone=${timeZone}`;
    this.api.get(url).pipe(take(1)).subscribe((res: any) => {
      if (res.items.length === 0) {
        this.bookingsNotFound = true;
        this._daysConfig = [];
        this.bookingsList = [];
        this.bookings = [];
        this.disableDates();
      }
      else {
        this.bookingsNotFound = false;
        this.bookingsList = [];
        this.bookings = [];
        this.bookingsList = res.items;
        this.bookingsList.forEach((b) => {
          b.StartTimeTz = this._moment.utc(b.StartTs).tz(this.zoneName).format('MM/DD/YYYY hh:mm a');
          b.EndTimeTz = this._moment.utc(b.EndTs).tz(this.zoneName).format('MM/DD/YYYY hh:mm a');
        });
        this.bookings = this.bookingsList.filter((b) => b.date === this.date);
        this.highlightBookingsOnDates();
      }
      this.isLoading.next(false);
    });
  }

  highlightBookingsOnDates() {
    this._daysConfig = [];
    this.bookingsList.forEach((booking) => {
      this._daysConfig.push({
        date: this.moment(booking.date, 'YYYY-MM-DD'),
        disable: false,
        cssClass: 'cal-booked-highlight'
      });
    });
    this.disableDates();
  }

  disableDates() {
    this.date = this.moment().format('YYYY-MM-DD');
    this.endDate = this.moment(this.date, 'YYYY-MM-DD').add(30, 'd').toDate();
    this.dayName = [this.translate.instant('Date-picker.weekdays.sunday'), this.translate.instant('Date-picker.weekdays.monday'), this.translate.instant('Date-picker.weekdays.tuesday'), this.translate.instant('Date-picker.weekdays.wednesday'), this.translate.instant('Date-picker.weekdays.thursday'), this.translate.instant('Date-picker.weekdays.friday'), this.translate.instant('Date-picker.weekdays.saturday')]

    // For mat-calendar, we don't need to convert to events
    // The calendar will handle date selection and we'll filter bookings based on selected date
  }

  private async translateMonths(): Promise<void> {
    for (let i = 0; i < 12; i++) {
      await lastValueFrom(this.translate.get(this.monthPickerFormat[i])).then((res: string) => {
        this.monthPickerFormat[i] = res;
      });
    }
  }


  onDateChange(event: any): void {
    this.date = this.moment(event).format('YYYY-MM-DD');
    this.bookingsNotFound = false;
    if (this.bookingsList.length > 0) {
      this.bookings = this.bookingsList.filter((b) => b.date === this.date);
      if (this.bookings.length < 1) {
        this.bookingsNotFound = true;
      }
    } else {
      this.bookingsNotFound = true;
    }
  }

  // Mat-calendar event handlers
  onDateClick(date: Date): void {
    this.date = this.moment(date).format('YYYY-MM-DD');
    this.bookingsNotFound = false;
    if (this.bookingsList.length > 0) {
      this.bookings = this.bookingsList.filter((b) => b.date == this.date);
      if (this.bookings.length < 1) {
        this.bookingsNotFound = true;
      }
    } else {
      this.bookingsNotFound = true;
    }
  }

  // Date class function for mat-calendar
  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {

    // Only apply classes in month view
    if (view !== 'month') {
      return '';
    }
    const dateString = this.moment(cellDate).format('YYYY-MM-DD');

    if (this.date === dateString) {
      return 'cal-selected';
    }

    // Find the day configuration for this date
    const dayConfig = this._daysConfig?.find(config =>
      this.moment(config.date).format('YYYY-MM-DD') === dateString
    );

    if (dayConfig) {
      return dayConfig.cssClass || '';
    }

    return '';
  };

  filterDates = (date: Date | null): boolean => {
    if (!date) return false;
    // Check if date is today or later (basic filter)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) { return false; }
    if (date > this.endDate) { return false; }

    // Check daysConfig for specific date restrictions
    const dateString = this.moment(date).format('YYYY-MM-DD');
    const dayConfig = this._daysConfig?.find(config =>
      this.moment(config.date).format('YYYY-MM-DD') === dateString
    );
    // If date has a configuration and is marked as disabled, filter it out
    if (dayConfig) {
      return dayConfig.disable ? false : true;
    }
    return true;
  };

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

}
