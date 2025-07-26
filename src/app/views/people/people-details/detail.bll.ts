import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CalendarOptions } from '@fullcalendar/core';
import moment from 'moment-timezone';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { DetailChangeService } from './detail-change.service';

@Injectable()
export class DetailBll {

  userId: any;
  date;
  endDate;
  type: 'string';
  bookings = [];
  bookingsList = [];
  bookingsNotFound = false;
  calendarOptions: CalendarOptions;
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
    this.endDate = moment(this.date, "YYYY-MM-DD").add(30, 'd').format("YYYY-MM-DD");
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
    this.endDate = moment(this.date, "YYYY-MM-DD").add(30, 'd').format("YYYY-MM-DD");
    this.dayName = [this.translate.instant("Date-picker.weekdays.sunday"), this.translate.instant("Date-picker.weekdays.monday"), this.translate.instant("Date-picker.weekdays.tuesday"), this.translate.instant("Date-picker.weekdays.wednesday"), this.translate.instant("Date-picker.weekdays.thursday"), this.translate.instant("Date-picker.weekdays.friday"), this.translate.instant("Date-picker.weekdays.saturday")]
    
    // Convert daysConfig to FullCalendar events
    const events = this.convertDaysConfigToEvents(this._daysConfig);
    
    this.calendarOptions = {
      initialView: 'dayGridMonth',
      validRange: {
        start: this.date,
        end: this.endDate
      },
      events: events,
      headerToolbar: {
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth'
      },
      locale: 'en',
      firstDay: 0, // Sunday
      height: 'auto',
      selectable: false,
      editable: false,
      dayMaxEvents: true
    };
  }

  convertDaysConfigToEvents(daysConfig: any[]): any[] {
    return daysConfig.map(config => ({
      start: config.date.format('YYYY-MM-DD'),
      display: 'background',
      backgroundColor: this.getBackgroundColorForCssClass(config.cssClass),
      allDay: true
    }));
  }

  getBackgroundColorForCssClass(cssClass: string): string {
    switch (cssClass) {
      case 'cal-booked-highlight':
        return '#4CAF50'; // Green for booked dates
      case 'cal-full-highlight':
        return '#F44336'; // Red for no availability/full
      case 'cal-limit-highlight':
        return '#FF9800'; // Orange for weekly limit reached
      default:
        return '#9E9E9E'; // Gray for blocked dates
    }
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

  // FullCalendar event handlers for Angular template
  onDateClick(arg: any) {
    this.date = arg.dateStr;
    this.bookingsNotFound = false;
    if (this.bookingsList.length > 0) {
      this.bookings = this.bookingsList.filter((b) => { return b.date === this.date });
      if (this.bookings.length < 1) {
        this.bookingsNotFound = true;
      }
    } else this.bookingsNotFound = true;
  }

  onSelect(arg: any) {
    // Not used in this context, but required for template compatibility
  }

  onDatesSet(arg: any) {
    // Optionally, update bookings or calendar state when the view changes
  }

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

}
