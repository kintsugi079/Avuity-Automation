import { Injectable, Injector } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { extendMoment } from 'moment-range';
import { Subject, take } from 'rxjs';
import { MatCalendarCellClassFunction } from '@angular/material/datepicker';
import { BaseBll } from '../../../commons/base.bll';


@Injectable()
export class DatePickerBll extends BaseBll {

  private calendarOptions: any = {daysConfig: [], pickMode:  'single'};

  weeklyLimit: number;

  bookingLimitDateCount: number;

  advanceBookingDateCount: number;

  private bookingLimitDate: any;

  private advanceBookingDate: any;

  private disableWeekdays: number[] = [0, 1, 2, 3, 4, 5, 6];

  private Moment = extendMoment(this._moment as any);

  private floorId: number;

  private timeZone: string;

  private myBookings: any;

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private datesSubject = new Subject<any>();
  dates$ = this.datesSubject.asObservable();

  private selectedDateSubject = new Subject<any>();
  selectedDate$ = this.selectedDateSubject.asObservable();

  private daysConfigSubject = new Subject<any>();
  daysConfig$ = this.daysConfigSubject.asObservable();

  dayName: string[] = [];
  monthName: string[] = [];

  constructor(
    protected injector: Injector,
    private translate: TranslateService
  ) {
    super(injector);
    this.storage.getLanguage().then((lang) => {
      if (lang) {
        this._moment.locale(lang.TranslationFile);
      }
    })
  }

  async getDatesAvailability(month: number, floorID: number, date, timeZone, type, organizer: any, isPreSelected?) {
    this.timeZone = timeZone;
    this.floorId = floorID;
    this.loadingSubject.next(true);
    await this.getMyBookings(this.moment().set('month', month - 1).startOf('month').format('YYYY-MM-DD'),
      this.moment().set('month', month - 1).endOf('month').format('YYYY-MM-DD'),
      this.zoneName, organizer);

    const formData = new FormData();
    formData.append('FloorId', floorID.toString());
    formData.append('month', month.toString());
    if (organizer) formData.append('organizer', organizer.UserId);

    let url: string = 'user/booking-restriction';
    this.addSubscription(
      this.api
        .post(url, formData)
        .pipe(take(1))
        .subscribe({
          next: (res: any) => {
            let currentMoment = this.moment(this.moment().tz(this.timeZone).format('YYYY-MM-DD'));
            this.advanceBookingDate = currentMoment.toDate();
            if (+res.building.advanceBookingdays && +res.building.advanceBookingdays > 0) {
              this.advanceBookingDate = this.moment(currentMoment).add(+res.building.advanceBookingdays - 1, 'days').toDate();
              this.advanceBookingDateCount = +res.building.advanceBookingdays;
            }
            if (+res.building.bookingDays && +res.building.bookingDays > 0) {
              this.bookingLimitDate = this.moment(currentMoment).add(+res.building.bookingDays - 1, 'days').toDate();
              this.bookingLimitDateCount = +res.building.bookingDays;
            }
            if (res.userWeeklyLimit)
              this.weeklyLimit = res.userWeeklyLimit;

            if (res.weekdaysAllowed) {
              this.disableWeekdays = [0, 1, 2, 3, 4, 5, 6];
              res.weekdaysAllowed.forEach((weekday: string) => {
                if (weekday == 'Sun')
                  this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 0 })
                else if (weekday === 'Mon')
                  this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 1 })
                else if (weekday === 'Tue')
                  this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 2 })
                else if (weekday === 'Wed')
                  this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 3 })
                else if (weekday === 'Thu')
                  this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 4 })
                else if (weekday === 'Fri')
                  this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 5 })
                else if (weekday === 'Sat')
                  this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 6 })

              })
              if (type == 'multi') {
                date = date.filter((d) => { return !this.disableWeekdays.includes(this.moment(d).day()) })
                this.selectedDateSubject.next(date)
              }
            } else {
              this.disableWeekdays = [];
            }
            this.generateAndManageDatesConfig(res, month, date, organizer, type, isPreSelected);
            this.datesSubject.next(res)
            this.loadingSubject.next(false);
          },
          error: (error: any) => {
            const code = error.status;
            switch (code) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                this.loadingSubject.next(false);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                this.loadingSubject.next(false);
                break;
            }
          }
        }), 'datesAvailabilitySub');
  }

  async getMyBookings(start, end, timezone, organizer: any) {
    return new Promise(async (resolve, _reject) => {
      let url: string = `booking/my-bookings?start=${start}&end=${end}&timeZone=${timezone}`;
      if (organizer) {
        url += `&organizer=${organizer.UserId}`;
      }
      this.addSubscription(
        this.api
          .get(url)
          .pipe(take(1))
          .subscribe((res: any) => {
            this.myBookings = res.data;
            resolve(true);
          }), 'myBookingsSub');
    });
  }

  async setDatesAvailability(res, date, month, organizer: any, type, isPreSelected?) {
    this.advanceBookingDate = new Date();
    if (+res.building.advanceBookingdays && +res.building.advanceBookingdays > 0) {
      this.advanceBookingDate = this.moment().add(+res.building.advanceBookingdays - 1, 'days').toDate();
      this.advanceBookingDateCount = +res.building.advanceBookingdays;
      date = date.filter((d) => { return this.moment(d).isAfter(this.moment(this.advanceBookingDate)) || d === this.moment(this.advanceBookingDate).format('YYYY-MM-DD') })
      this.selectedDateSubject.next(date)
    }
    if (+res.building.bookingDays && +res.building.bookingDays > 0) {
      this.bookingLimitDate = this.moment().add(+res.building.bookingDays - 1, 'days').toDate();
      this.bookingLimitDateCount = +res.building.bookingDays;
    }
    //this.PredefinedDates = date;
    //res.userWeeklyLimit = 4
    if (res.userWeeklyLimit)
      this.weeklyLimit = res.userWeeklyLimit;

    if (res.weekdaysAllowed) {
      this.disableWeekdays = [0, 1, 2, 3, 4, 5, 6];
      res.weekdaysAllowed.forEach((weekday: string) => {
        if (weekday == 'Sun')
          this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 0 })
        else if (weekday === 'Mon')
          this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 1 })
        else if (weekday === 'Tue')
          this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 2 })
        else if (weekday === 'Wed')
          this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 3 })
        else if (weekday === 'Thu')
          this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 4 })
        else if (weekday === 'Fri')
          this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 5 })
        else if (weekday === 'Sat')
          this.disableWeekdays = this.disableWeekdays.filter((w) => { return w != 6 })

      })
      if (type == 'multi') {
        date = date.filter((d) => { return !this.disableWeekdays.includes(this.moment(d).day()) })
        this.selectedDateSubject.next(date)
      }
    } else {
      this.disableWeekdays = [];
    }
    this.generateAndManageDatesConfig(res, month, date, organizer, type, isPreSelected);
    this.datesSubject.next(res)
    this.loadingSubject.next(false);

  }

  generateAndManageDatesConfig(date, month, selectedDate, organizer: any, type, isPreSelected?) {
    let _daysConfig: any[] = [];

    if (this.timeZone) {
      const currentDate = this.moment(this.moment().tz(this.timeZone).format('YYYY-MM-DD'));
      if (this.moment().isBefore(currentDate)) {
        this.addToDaysConfig(_daysConfig, [this.moment().format('YYYY-MM-DD')], true, 'cal-limit-highlight');
      }
    }

    //#region Hide Dates
    // let hideDates = this.generateHiddenDates(month, date.userBookedDates);
    // this.addToDaysConfig(_daysConfig, hideDates, true,'')
    //#endregion Hide Dates

    //#region Taken checks
    if (date.areaBookedDates && date.areaBookedDates.length > 0) {
      if (type === 'multi') {
        selectedDate = selectedDate.filter((d) => { if (!date.areaBookedDates.includes(d)) return true })
        this.selectedDateSubject.next(selectedDate)
      }
      this.addToDaysConfig(_daysConfig, date.areaBookedDates, false, 'cal-full-highlight');
    }
    //#endregion Taken checks

    //#region Is Full Checks
    if (date.floorCapacity && date.floorDates && date.floorDates.length > 0) {
      if (type === 'multi') {
        selectedDate = selectedDate.filter((d) => { if (!date.floorDates.includes(d)) return true })
        this.selectedDateSubject.next(selectedDate)
      }
      this.addToDaysConfig(_daysConfig, date.floorDates, true, 'cal-full-highlight');
    }
    //#endregion Is Full Checks

    //#region Booked Dates
    if (date.userBookedDates) {
      let disbaleBookedDates = date.userBookedDates.filter((d) => { return this.disableWeekdays.includes(this.moment(d).day()) })
      let enableBookedDates = date.userBookedDates.filter((d) => { return !this.disableWeekdays.includes(this.moment(d).day()) })
      this.addToDaysConfig(_daysConfig, disbaleBookedDates, true, 'cal-booked-highlight');
      this.addToDaysConfig(_daysConfig, enableBookedDates, false, 'cal-booked-highlight');
    }
    //#endregion Booked Dates

    //#region Dates blocked
    if (date.datesBlocked) {
      if (type === 'multi') {
        selectedDate = selectedDate.filter((d) => { if (!date.datesBlocked.includes(d)) return true })
        this.selectedDateSubject.next(selectedDate)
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
      let start = this.moment().month(month - 1).startOf('month');
      let end = this.moment().month(month - 1).endOf('month');
      let _weeks = Array.from(this.Moment.range(start, end).by('week'));

      let floorBookedDates = [];
      date.userBookedDates.forEach(date => {
        if (this.myBookings.find(item => item.FloorId == this.floorId && (!item.organizer || item.organizer == organizer.email)
          && this.moment(item.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(item.timeZone).format('YYYY-MM-DD') == date)) {
          floorBookedDates.push(date);
        }
      });

      let otherBookedDates = [];
      date.userBookedDates.forEach(date => {
        if (this.myBookings.find(item => item.FloorId != this.floorId && this.moment(item.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(item.timeZone).format('YYYY-MM-DD') == date)) {
          otherBookedDates.push(date);
        }
      });

      //if(!this.isGeneralAdmission){
      //Disable booked dates from previous month
      let firstDayofStartWeek = this.moment(start).startOf('week');
      let lastDayofStartWeek = this.moment(start).endOf('week');
      let firstWeekRange = Array.from(this.Moment.range(firstDayofStartWeek, lastDayofStartWeek).by('day'));
      //_daysConfig = this.disableBookedDates(_daysConfig, date.userBookedDates, firstWeekRange,selectedDate,type)


      //Disable booked dates from next month
      let firstDayofEndWeek = this.moment(end).startOf('week');
      let lastDayofEndWeek = this.moment(end).endOf('week');
      let lastWeekRange = Array.from(this.Moment.range(firstDayofEndWeek, lastDayofEndWeek).by('day'));
      //_daysConfig = this.disableBookedDates(_daysConfig, date.userBookedDates, lastWeekRange,selectedDate,type)

      // }
      //All weeks of month check


      _weeks.forEach(w => {
        let startWeek = this.moment(w).startOf('week');
        let endWeek = this.moment(w).endOf('week');
        let weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));

        let totalSumw = this.generateCountForWeeklyLimit(weekRange, floorBookedDates, selectedDate, type, date.userWeeklyLimit, isPreSelected);
        if (totalSumw >= date.userWeeklyLimit) {
          let range = []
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

          })

          this.addToDaysConfig(_daysConfig, range, true, 'cal-limit-highlight', 'Limit');

          //_daysConfig = this.disableBookedDates(_daysConfig, otherBookedDates, weekRange, selectedDate, type)
        }
      })

      //End All weeks of month check

    }

    //#endregion Disable Dates based on Weekly Limit Check

    // if (selectedDate && selectedDate.length > 0 && type === 'multi')
    //   _daysConfig = _daysConfig.filter(v => !selectedDate.includes(this.moment(v.date).format('YYYY-MM-DD')));
    this.dayName = [this.translate.instant("Date-picker.weekdays.sun_1"), this.translate.instant("Date-picker.weekdays.mon_1"), this.translate.instant("Date-picker.weekdays.tue_1"), this.translate.instant("Date-picker.weekdays.wed_1"), this.translate.instant("Date-picker.weekdays.thu_1"), this.translate.instant("Date-picker.weekdays.fri_1"), this.translate.instant("Date-picker.weekdays.sat_1")]
    this.monthName = [
      this.translate.instant("Date-picker.months.jan"),
      this.translate.instant("Date-picker.months.feb"),
      this.translate.instant("Date-picker.months.mar"),
      this.translate.instant("Date-picker.months.apr"),
      this.translate.instant("Date-picker.months.may"),
      this.translate.instant("Date-picker.months.jun"),
      this.translate.instant("Date-picker.months.jul"),
      this.translate.instant("Date-picker.months.aug"),
      this.translate.instant("Date-picker.months.sep"),
      this.translate.instant("Date-picker.months.oct"),
      this.translate.instant("Date-picker.months.nov"),
      this.translate.instant("Date-picker.months.dec"),
    ]

     // Store daysConfig in calendarOptions for dateClass function to access
     this.calendarOptions.daysConfig = _daysConfig;
     this.daysConfigSubject.next(_daysConfig);
  }

  // Add configured dates to days config
  addToDaysConfig(daysConfig, dates, disable: boolean, cssClass: string, subTitle?: string) {
    dates.forEach(d => {
      let prevConfig = daysConfig.find(item => item.date.format('YYYY-MM-DD') == this.moment(d, 'YYYY-MM-DD').format('YYYY-MM-DD'));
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
  // Add configured dates to days config

  disableBookedDates(daysConfig, bookedDates, weekRange, selectedDate, type) {
    weekRange.forEach(wr => {
      if (bookedDates && bookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
        if ((type == 'multi' && !selectedDate.includes(wr.format('YYYY-MM-DD')))) {
          let index = daysConfig.findIndex((d) => {
            return this.moment(wr).isSame(d.date)
          })
          daysConfig.splice(index, 1)
          daysConfig.push({
            date: this.moment(wr, 'YYYY-MM-DD'),
            disable: true,
            cssClass: 'cal-booked-highlight'
          });

        } else if (type !== 'multi' && selectedDate != wr.format('YYYY-MM-DD')) {
          let index = daysConfig.findIndex((d) => {
            return this.moment(wr).isSame(d.date)
          })
          daysConfig.splice(index, 1)
          daysConfig.push({
            date: this.moment(wr, 'YYYY-MM-DD'),
            disable: true,
            cssClass: 'cal-booked-highlight'
          });
        }
      }
    });
    return daysConfig
  }

  generateCountForWeeklyLimit(weekRange, userBookedDates, date, type, weeklyLimit, isPreSelected?) {
    let bookingCount = 0;
    let selectedCount = 0;
    weekRange.forEach(wr => {
      if (date && type !== 'multi') {

        if (date === this.moment(wr).format('YYYY-MM-DD')) {
          selectedCount++;
        }
        if (userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          bookingCount++;
        }
        userBookedDates.forEach(bd => {
          if (this.moment(bd).isSame(this.moment(wr))) {
            if (date === (this.moment(bd).format('YYYY-MM-DD'))) {
              bookingCount--;
            }
          }
        })

      } else {
        if (date && date.length > 0) {
          if (date.includes(this.moment(wr).format('YYYY-MM-DD'))) {
            selectedCount++;
          }
        }
        if (userBookedDates?.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          bookingCount++;
        }
        userBookedDates?.forEach(bd => {
          if (this.moment(bd, 'YYYY-MM-DD').isSame(this.moment(wr))) {
            if (date && date.length > 0) {
              if (date.includes(this.moment(bd).format('YYYY-MM-DD'))) {
                selectedCount--;
              }
            }
          }
        });
      }
    })

    if (bookingCount >= weeklyLimit && type == 'multi') {
      if (isPreSelected) {
        let index = date.findIndex((sd) => { return weekRange.find((wr) => { return wr.format('YYYY-MM-DD') === sd }) })
        if (index !== -1) {
          date.splice(index, 1)
          this.selectedDateSubject.next(date)
        }
      }
    }
    return bookingCount + selectedCount;
  }

  generateHiddenDates(month, userBookedDates) {
    let hideDates: any[] = [];
    let start = this.moment().month(month - 1).startOf('month');
    let end = this.moment().month(month - 1).endOf('month');
    let firstDayOfMonth = this.moment().month(month - 1).startOf('month').get('day');

    if (firstDayOfMonth == 0) {

    } else if (firstDayOfMonth == 1) {
      let previousMonthDates = this.moment(start).subtract(1, 'day');
      if (!userBookedDates.includes(this.moment(previousMonthDates).format('YYYY-MM-DD')))
        hideDates.push(previousMonthDates);
    } else {
      for (let i = 1; i < firstDayOfMonth + 1; i++) {
        let previousMonthDates = this.moment(start).subtract(i, 'day');
        if (!userBookedDates.includes(this.moment(previousMonthDates).format('YYYY-MM-DD')))
          hideDates.push(previousMonthDates);
      }
    }

    let lastDayOfMonth = this.moment().month(month - 1).endOf('month').get('day');

    if (lastDayOfMonth == 6) {

    } else if (lastDayOfMonth == 5) {
      let nextMonthDates = this.moment(end).add(1, 'day');
      if (!userBookedDates.includes(this.moment(nextMonthDates).format('YYYY-MM-DD')))
        hideDates.push(nextMonthDates);
    } else {
      for (let i = 1; i < 7 - lastDayOfMonth; i++) {
        let nextMonthDates = this.moment(end).add(i, 'day');
        if (!userBookedDates.includes(this.moment(nextMonthDates).format('YYYY-MM-DD')))
          hideDates.push(nextMonthDates);
      }
    }
    return hideDates;
  }

  // Date class function for mat-calendar
  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    // Only apply classes in month view
    if (view !== 'month') {
      return '';
    }
    const dateString = this.moment(cellDate).format('YYYY-MM-DD');
    
    // Find the day configuration for this date
    const dayConfig = this.calendarOptions.daysConfig?.find(config => 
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
    if (date < today) {return false;}
    if (date > this.bookingLimitDate) {return false;}
    
    // Check daysConfig for specific date restrictions
    const dateString = this.moment(date).format('YYYY-MM-DD');
    const dayConfig = this.calendarOptions.daysConfig?.find(config => 
      this.moment(config.date).format('YYYY-MM-DD') === dateString
    );
    //console.log(dateString)
    // If date has a configuration and is marked as disabled, filter it out
    if (dayConfig){
      //console.log(dayConfig)
      return dayConfig.disable ? false : true;
    }
    return true;
  };
}
