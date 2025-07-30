import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import moment from 'moment-timezone';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { DetailChangeService } from './detail-change.service';
import { MatCalendarCellClassFunction } from '@angular/material/datepicker';

@Injectable()
export class DetailBll {

  userId: any;
  date;
  endDate;
  type: 'string';
  bookings = [];
  bookingsList = [];
  bookingsNotFound = false;
  selectedDate: Date;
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
    private api: ApiService,
    private translate: TranslateService,
    private detailChangeService: DetailChangeService
  ) {
    this.date = moment().format("YYYY-MM-DD");
    this.endDate = moment(this.date, "YYYY-MM-DD").add(30, 'd').toDate();
    this.selectedDate = new Date();
  }

  public async getPeopleDetail(userId) {
    await this.translateMonths()
    this.isLoading.next(true);
    let url: string = `user/user-profile?UserId=${userId}`;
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

      if (requestType === "send") {
        this.peopleDetail.followStatus.push('request_sent');
      }
      else if (requestType === "accept") {
        this.peopleDetail.followStatus = this.peopleDetail.followStatus.filter(
          (status) => (status !== 'request_received')
        );
        // this.peopleDetail.followStatus.push('remove_follower');
        this.peopleDetail.followStatus.push('follower');
      }
      else if (requestType === "reject") {
        this.peopleDetail.followStatus = this.peopleDetail.followStatus.filter((status) => (status !== 'request_received'));
      }
      else if (requestType === "stop") {
        this.peopleDetail.followStatus = this.peopleDetail.followStatus.filter((status) => (status !== 'following'));
      }
      else if (requestType === "remove") {
        this.peopleDetail.followStatus = this.peopleDetail.followStatus.filter((status) => (status !== 'follower'));
      }
      this.isLoading.next(false);
      this.detailChangeService.followStatusChangedSubject.next(1);
    })
  }

  async getBookings(timezone: string, start: string, end: string) {
    this.isLoading.next(true);
    let url: string = `community/get-bookings?UserId=${this.userId}&start=${start}&end=${end}&timeZone=${timezone}`;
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
          b.StartTimeTz = moment.utc(b.StartTs).tz(moment.tz.guess()).format('MM/DD/YYYY hh:mm a');
          b.EndTimeTz = moment.utc(b.EndTs).tz(moment.tz.guess()).format('MM/DD/YYYY hh:mm a');
        });
        this.bookings = this.bookingsList.filter((b) => { return b.date === this.date });
        this.highlightBookingsOnDates();
      }
      this.isLoading.next(false);
    });
  }

  highlightBookingsOnDates() {
    this._daysConfig = [];
    this.bookingsList.forEach((booking) => {
      this._daysConfig.push({
        date: moment(booking.date, 'YYYY-MM-DD'),
        disable: false,
        cssClass: 'cal-booked-highlight'
      });
    });
    this.disableDates();
  }

  disableDates() {
    this.date = moment().format("YYYY-MM-DD");
    this.endDate = moment(this.date, "YYYY-MM-DD").add(30, 'd').toDate();
    this.dayName = [this.translate.instant("Date-picker.weekdays.sunday"), this.translate.instant("Date-picker.weekdays.monday"), this.translate.instant("Date-picker.weekdays.tuesday"), this.translate.instant("Date-picker.weekdays.wednesday"), this.translate.instant("Date-picker.weekdays.thursday"), this.translate.instant("Date-picker.weekdays.friday"), this.translate.instant("Date-picker.weekdays.saturday")]
    
    // For mat-calendar, we don't need to convert to events
    // The calendar will handle date selection and we'll filter bookings based on selected date
  }

  

  async translateMonths() {
    for (let i = 0; i < 12; i++) {
      await this.translate.get(this.monthPickerFormat[i]).toPromise().then((res: string) => {
        this.monthPickerFormat[i] = res;
      });
    }
  }

  async onDateChange(event) {
    this.date = moment(event).format("YYYY-MM-DD");
    this.bookingsNotFound = false;
    if (this.bookingsList.length > 0) {
      this.bookings = this.bookingsList.filter((b) => { return b.date === this.date })
      if (this.bookings.length < 1) {
        this.bookingsNotFound = true;
      }
    } else this.bookingsNotFound = true;
  }

  // Mat-calendar event handlers
  onDateClick(date: Date) {
    this.selectedDate = date;
    this.date = moment(date).format("YYYY-MM-DD");
    this.bookingsNotFound = false;
    if (this.bookingsList.length > 0) {
      this.bookings = this.bookingsList.filter((b) => { return b.date === this.date });
      if (this.bookings.length < 1) {
        this.bookingsNotFound = true;
      }
    } else this.bookingsNotFound = true;
  }

  // Date class function for mat-calendar
  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    // Only apply classes in month view
    if (view !== 'month') {
      return '';
    }
    const dateString = moment(cellDate).format('YYYY-MM-DD');
  
    // Find the day configuration for this date
    const dayConfig = this._daysConfig?.find(config => 
       moment(config.date).format('YYYY-MM-DD') === dateString
    );
    
    if (dayConfig) {
      return dayConfig.cssClass || '';
    }


    return '';
  };

  filterDates = (date: Date | null): boolean => {
    if (!date) return false;
     console.log(this.endDate)
    // Check if date is today or later (basic filter)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) {return false;}
    if (date > this.endDate) {return false;}
    
    // Check daysConfig for specific date restrictions
    const dateString = moment(date).format('YYYY-MM-DD');
    const dayConfig = this._daysConfig?.find(config => 
      moment(config.date).format('YYYY-MM-DD') === dateString
    );
    //console.log(dateString)
    // If date has a configuration and is marked as disabled, filter it out
    if (dayConfig){
      //console.log(dayConfig)
      return dayConfig.disable ? false : true;
    }
    return true;
  };

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

}
