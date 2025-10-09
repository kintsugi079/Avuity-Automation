import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { MatCalendarCellClassFunction } from '@angular/material/datepicker';
import { TranslateService } from '@ngx-translate/core';
import { extendMoment } from 'moment-range';
import { catchError, finalize, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { Organizer } from '../../../commons/organizer';

@Injectable()
export class DatePickerBll extends BaseBll {

  private calendarOptions: any = { daysConfig: [], pickMode: 'single' };

  private bookingLimitDate: any;

  private advanceBookingDate: any;

  private disableWeekdays: number[] = [0, 1, 2, 3, 4, 5, 6];

  private Moment = extendMoment(this._moment as any);

  private myBookings: any;

  private dayName: string[] = [];

  private monthName: string[] = [];

  weeklyLimit: number;

  bookingLimitDateCount: number;

  advanceBookingDateCount: number;

  floorId: string;

  timeZone: string;

  bookingRestrictions: any; // For logged in user

  organizer: Organizer;

  guest?: Organizer;

  private get organizerId(): string | null {
    return this.guest?.email || this.organizer?.UserId;
  }

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private datesSubject = new Subject<any>();
  dates$ = this.datesSubject.asObservable();

  private selectedDateSubject = new Subject<any>();
  selectedDate$ = this.selectedDateSubject.asObservable();

  private daysConfigSubject = new Subject<any>();
  daysConfig$ = this.daysConfigSubject.asObservable();

  constructor(
    protected injector: Injector,
    private translate: TranslateService
  ) {
    super(injector);
    this.storage.getLanguage().then((lang: any) => {
      if (lang) {
        this._moment.locale(lang.TranslationFile);
      }
    })
  }

  async getDatesAvailability(month: number, date: any, type: string, isPreSelected?: boolean): Promise<void> {
    this.loadingSubject.next(true);
    const start = this.moment().set('month', month - 1).startOf('month').format('YYYY-MM-DD');
    const end = this.moment().set('month', month - 1).endOf('month').format('YYYY-MM-DD');
    await this.getMyBookings(start, end);

    const user: any = await this.storage.getUser();
    const bres = this.bookingRestrictions;

    if (bres && (!this.organizer || (user.UserId == this.organizer.UserId))) {
      this.applyBookingRestrictions(bres, date, type);
      this.generateAndManageDatesConfig(bres, month, date, type, isPreSelected);
      this.datesSubject.next(bres);
      delete this.bookingRestrictions; // remove after first time use
      this.loadingSubject.next(false);
      return;
    }

    const formData = new FormData();
    formData.append('FloorId', this.floorId);
    formData.append('month', month.toString());
    if (this.organizerId) {
      formData.append('organizer', this.organizerId);
    }
    const url: string = 'user/booking-restriction';
    this.addSubscription(
      this.api
        .post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            this.applyBookingRestrictions(res, date, type);
            this.generateAndManageDatesConfig(res, month, date, type, isPreSelected);
            this.datesSubject.next(res);
          },
          error: (error: any) => {
            const code = error.status;
            switch (code) {
              case HttpStatusCode.BadRequest:
                this.toast.presentToast(error.error?.message);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                break;
            }
          }
        }), 'datesAvailabilitySub');
  }

  private applyBookingRestrictions(res: any, date: any, type: string): void {

    const currentMoment = this.moment(this.moment().tz(this.timeZone).format('YYYY-MM-DD'), 'YYYY-MM-DD');
    this.advanceBookingDate = currentMoment.toDate();

    const advanceBookingDays: number = +res.building.advanceBookingdays;
    const bookingDays: number = +res.building.bookingDays;

    if (advanceBookingDays > 0) {
      this.advanceBookingDate = this.moment(currentMoment).add(advanceBookingDays - 1, 'days').toDate();
      this.advanceBookingDateCount = advanceBookingDays;
    }

    if (bookingDays > 0) {
      this.bookingLimitDate = this.moment(currentMoment).add(bookingDays - 1, 'days').toDate();
      this.bookingLimitDateCount = bookingDays;
    }

    if (res.userWeeklyLimit) {
      this.weeklyLimit = res.userWeeklyLimit;
    }

    if (res.weekdaysAllowed) {
      this.disableWeekdays = [0, 1, 2, 3, 4, 5, 6];
      res.weekdaysAllowed.forEach((weekday: string) => {
        if (weekday == 'Sun')
          this.disableWeekdays = this.disableWeekdays.filter(w => w != 0);
        else if (weekday === 'Mon')
          this.disableWeekdays = this.disableWeekdays.filter(w => w != 1);
        else if (weekday === 'Tue')
          this.disableWeekdays = this.disableWeekdays.filter(w => w != 2);
        else if (weekday === 'Wed')
          this.disableWeekdays = this.disableWeekdays.filter(w => w != 3);
        else if (weekday === 'Thu')
          this.disableWeekdays = this.disableWeekdays.filter(w => w != 4);
        else if (weekday === 'Fri')
          this.disableWeekdays = this.disableWeekdays.filter(w => w != 5);
        else if (weekday === 'Sat')
          this.disableWeekdays = this.disableWeekdays.filter(w => w != 6);
      });
      if (type == 'multi') {
        date = date.filter((d: any) => !this.disableWeekdays.includes(this.moment(d).day()));
        this.selectedDateSubject.next(date);
      }
    } else {
      this.disableWeekdays = [];
    }
  }

  private async getMyBookings(start: string, end: string): Promise<boolean> {
    return new Promise((resolve, _reject) => {
      let url: string = `booking/my-bookings?start=${start}&end=${end}&timeZone=${this.zoneName}`;
      if (this.organizerId) {
        url += `&organizer=${this.organizerId}`;
      }
      this.addSubscription(
        this.api
          .get(url)
          .pipe(
            take(1),
            catchError((error: any) => {
              this.loadingSubject.next(false);
              return throwError(() => error);
            })
          )
          .subscribe((res: any) => {
            this.myBookings = res.data;
            resolve(true);
          }), 'myBookingsSub');
    });
  }

  generateAndManageDatesConfig(date: any, month: number, selectedDate: any, type: string, isPreSelected?: boolean): void {
    const _daysConfig: any[] = [];

    const currentDate = this.moment(this.moment().tz(this.timeZone).format('YYYY-MM-DD'));
    if (this.moment().isBefore(currentDate)) {
      this.addToDaysConfig(_daysConfig, [this.moment().format('YYYY-MM-DD')], true, 'cal-limit-highlight');
    }

    //#region Hide Dates
    // const hideDates = this.generateHiddenDates(month, date.userBookedDates);
    // this.addToDaysConfig(_daysConfig, hideDates, true,'')
    //#endregion Hide Dates

    //#region Taken checks
    if (date.areaBookedDates?.length > 0) {
      if (type === 'multi') {
        selectedDate = selectedDate.filter((d: any) => !date.areaBookedDates.includes(d));
        this.selectedDateSubject.next(selectedDate);
      }
      this.addToDaysConfig(_daysConfig, date.areaBookedDates, false, 'cal-full-highlight');
    }
    //#endregion Taken checks

    //#region Is Full Checks
    if (date.floorCapacity && date.floorDates?.length > 0) {
      if (type === 'multi') {
        selectedDate = selectedDate.filter((d) => { if (!date.floorDates.includes(d)) return true })
        this.selectedDateSubject.next(selectedDate);
      }
      this.addToDaysConfig(_daysConfig, date.floorDates, true, 'cal-full-highlight');
    }
    //#endregion Is Full Checks

    //#region Booked Dates
    if (date.userBookedDates) {
      const disbaleBookedDates = date.userBookedDates.filter((d) => { return this.disableWeekdays.includes(this.moment(d).day()) })
      const enableBookedDates = date.userBookedDates.filter((d) => { return !this.disableWeekdays.includes(this.moment(d).day()) })
      this.addToDaysConfig(_daysConfig, disbaleBookedDates, true, 'cal-booked-highlight');
      this.addToDaysConfig(_daysConfig, enableBookedDates, false, 'cal-booked-highlight');
    }
    //#endregion Booked Dates

    //#region Dates blocked
    if (date.datesBlocked) {
      if (type === 'multi') {
        selectedDate = selectedDate.filter((d) => { if (!date.datesBlocked.includes(d)) return true })
        this.selectedDateSubject.next(selectedDate);
      }
      this.addToDaysConfig(_daysConfig, date.datesBlocked, true, 'cal-blocked-dates-highlight');
    }
    //#endregion Dates Blocked

    //#region Disable Dates based on Booking Limit and Advance Booking Days
    _daysConfig.forEach((dc, i) => {
      if (dc.cssClass === 'cal-booked-highlight' || dc.cssClass === 'cal-full-highlight') {

        if (this.moment(dc.date).isBefore(this.moment(this.advanceBookingDate).subtract(1, 'day'))) {
          _daysConfig[i].disable = true;
        }
        if (this.moment(dc.date).isAfter(this.moment(this.bookingLimitDate))) {
          _daysConfig[i].disable = true;
        }
      }
      if (this.moment(dc.date).isBefore(this.moment().subtract(1, 'day'))) {
        _daysConfig[i].disable = true;
      }
      if (this.moment(dc.date).isBefore(this.moment(this.advanceBookingDate))) {
        _daysConfig[i].disable = true;
      }
    });

    //#endregion Disable Dates based on Booking Limit and Advance Booking Days

    //#region Disable Dates based on Weekly Limit Check
    if (date.userWeeklyLimit) {
      const start = this.moment().month(month - 1).startOf('month');
      const end = this.moment().month(month - 1).endOf('month');
      const _weeks = Array.from(this.Moment.range(start, end).by('week'));

      const floorBookedDates = [];
      date.userBookedDates.forEach((date: any) => {
        if (this.myBookings.find((x: any) => x.FloorId == this.floorId && (!x.organizer || x.organizer == this.organizer?.email)
          && this.moment(x.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(x.timeZone).format('YYYY-MM-DD') == date)) {
          floorBookedDates.push(date);
        }
      });

      const otherBookedDates = [];
      date.userBookedDates.forEach(date => {
        if (this.myBookings.find(item => item.FloorId != this.floorId && this.moment(item.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(item.timeZone).format('YYYY-MM-DD') == date)) {
          otherBookedDates.push(date);
        }
      });

      //if(!this.isGeneralAdmission){
      //Disable booked dates from previous month
      const firstDayofStartWeek = this.moment(start).startOf('week');
      const lastDayofStartWeek = this.moment(start).endOf('week');
      const firstWeekRange = Array.from(this.Moment.range(firstDayofStartWeek, lastDayofStartWeek).by('day'));
      //_daysConfig = this.disableBookedDates(_daysConfig, date.userBookedDates, firstWeekRange,selectedDate,type)


      //Disable booked dates from next month
      const firstDayofEndWeek = this.moment(end).startOf('week');
      const lastDayofEndWeek = this.moment(end).endOf('week');
      // const lastWeekRange = Array.from(this.Moment.range(firstDayofEndWeek, lastDayofEndWeek).by('day'));
      //_daysConfig = this.disableBookedDates(_daysConfig, date.userBookedDates, lastWeekRange,selectedDate,type)

      // }
      //All weeks of month check

      _weeks.forEach(w => {
        const startWeek = this.moment(w).startOf('week');
        const endWeek = this.moment(w).endOf('week');
        const weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));

        const totalSumw = this.generateCountForWeeklyLimit(weekRange, floorBookedDates, selectedDate, type, date.userWeeklyLimit, isPreSelected);
        if (totalSumw >= date.userWeeklyLimit) {
          const range = []
          weekRange.forEach((wr) => {
            if (type === 'multi') {
              if (!date.userBookedDates.includes(wr.format('YYYY-MM-DD')) && !selectedDate.includes(wr.format('YYYY-MM-DD'))) {
                range.push(wr)
              }
            } else {
              if (!floorBookedDates.includes(wr.format('YYYY-MM-DD')) && selectedDate != wr.format('YYYY-MM-DD')) {
                range.push(wr)
              }
            }
          });

          this.addToDaysConfig(_daysConfig, range, true, 'cal-limit-highlight', 'Limit');

          //_daysConfig = this.disableBookedDates(_daysConfig, otherBookedDates, weekRange, selectedDate, type)
        }
      });
      //End All weeks of month check
    }

    //#endregion Disable Dates based on Weekly Limit Check

    // if (selectedDate && selectedDate.length > 0 && type === 'multi')
    //   _daysConfig = _daysConfig.filter(v => !selectedDate.includes(this.moment(v.date).format('YYYY-MM-DD')));
    this.dayName = [
      this.translate.instant('Date-picker.weekdays.sun_1'),
      this.translate.instant('Date-picker.weekdays.mon_1'),
      this.translate.instant('Date-picker.weekdays.tue_1'),
      this.translate.instant('Date-picker.weekdays.wed_1'),
      this.translate.instant('Date-picker.weekdays.thu_1'),
      this.translate.instant('Date-picker.weekdays.fri_1'),
      this.translate.instant('Date-picker.weekdays.sat_1')
    ];

    this.monthName = [
      this.translate.instant('Date-picker.months.jan'),
      this.translate.instant('Date-picker.months.feb'),
      this.translate.instant('Date-picker.months.mar'),
      this.translate.instant('Date-picker.months.apr'),
      this.translate.instant('Date-picker.months.may'),
      this.translate.instant('Date-picker.months.jun'),
      this.translate.instant('Date-picker.months.jul'),
      this.translate.instant('Date-picker.months.aug'),
      this.translate.instant('Date-picker.months.sep'),
      this.translate.instant('Date-picker.months.oct'),
      this.translate.instant('Date-picker.months.nov'),
      this.translate.instant('Date-picker.months.dec')
    ];

    // Store daysConfig in calendarOptions for dateClass function to access
    this.calendarOptions.daysConfig = _daysConfig;
    this.daysConfigSubject.next(_daysConfig);
  }

  // Add configured dates to days config
  private addToDaysConfig(daysConfig: any[], dates: any[], disable: boolean, cssClass: string, subTitle?: string) {
    dates.forEach((d: any) => {
      const prevConfig = daysConfig.find(x => x.date.format('YYYY-MM-DD') == this.moment(d, 'YYYY-MM-DD').format('YYYY-MM-DD'));
      if (prevConfig) {
        prevConfig.subTitle = subTitle ? subTitle : '';
        prevConfig.disable = this.disableWeekdays.includes(this.moment(d).day()) ? true : disable;
        prevConfig.cssClass = cssClass;
      } else {
        daysConfig.push({
          date: this.moment(d, 'YYYY-MM-DD'),
          subTitle: subTitle ? subTitle : '',
          disable: this.disableWeekdays.includes(this.moment(d).day()) ? true : disable,
          cssClass: cssClass
        });
      }
    });
  }

  private generateCountForWeeklyLimit(weekRange: any[], userBookedDates: any[], date: any, type: string, weeklyLimit: number, isPreSelected?: boolean): number {
    let bookingCount = 0;
    let selectedCount = 0;
    weekRange.forEach((wr: any) => {
      if (date && type !== 'multi') {

        if (date === this.moment(wr).format('YYYY-MM-DD')) {
          selectedCount++;
        }
        if (userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          bookingCount++;
        }
        userBookedDates.forEach((bd: any) => {
          if (this.moment(bd).isSame(this.moment(wr))) {
            if (date === (this.moment(bd).format('YYYY-MM-DD'))) {
              bookingCount--;
            }
          }
        })

      } else {
        if (date?.length > 0) {
          if (date.includes(this.moment(wr).format('YYYY-MM-DD'))) {
            selectedCount++;
          }
        }
        if (userBookedDates) {
          if (userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
            bookingCount++;
          }
          userBookedDates.forEach((bd: any) => {
            if (this.moment(bd, 'YYYY-MM-DD').isSame(this.moment(wr))) {
              if (date && date.length > 0) {
                if (date.includes(this.moment(bd).format('YYYY-MM-DD'))) {
                  selectedCount--;
                }
              }
            }
          });
        }
      }
    });

    if (bookingCount >= weeklyLimit && type == 'multi') {
      if (isPreSelected) {
        const index = date.findIndex((sd: any) => weekRange.find((wr: any) => wr.format('YYYY-MM-DD') === sd))
        if (index !== -1) {
          date.splice(index, 1);
          this.selectedDateSubject.next(date);
        }
      }
    }
    return bookingCount + selectedCount;
  }

  // Date class function for mat-calendar
  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    // Only apply classes in month view
    if (view !== 'month') {
      return '';
    }
    const dateString = this.moment(cellDate).tz(this.timeZone).format('YYYY-MM-DD');

    // Find the day configuration for this date
    const dayConfig = this.calendarOptions.daysConfig?.find(config =>
      this.moment(config.date).tz(this.timeZone).format('YYYY-MM-DD') === dateString
    );

    if (dayConfig) {
      return dayConfig.cssClass || '';
    }
    return '';
  };

  filterDates = (date: Date | null): boolean => {
    if (!date) return false;

    //date = this.moment(date).tz(this.timeZone).toDate();
    // Check if date is today or later (basic filter)
    const today = this.moment(this.moment(new Date()).tz(this.timeZone).format('YYYY-MM-DD'),'YYYY-MM-DD').toDate();
    today.setHours(0, 0, 0, 0);
    if (date < today) { return false; }
    if (date > this.bookingLimitDate) { return false; }

    // Check daysConfig for specific date restrictions
    const dateString = this.moment(date).tz(this.timeZone).format('YYYY-MM-DD');
    const dayConfig = this.calendarOptions.daysConfig?.find(config =>
      this.moment(config.date).tz(this.timeZone).format('YYYY-MM-DD') === dateString
    );
    // If date has a configuration and is marked as disabled, filter it out
    if (dayConfig) {
      return dayConfig.disable ? false : true;
    }
    return true;
  };

}
