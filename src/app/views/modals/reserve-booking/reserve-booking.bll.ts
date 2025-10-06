import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { MatCalendarCellClassFunction } from '@angular/material/datepicker';
import { ModalController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { extendMoment } from 'moment-range';
import { BehaviorSubject, catchError, finalize, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { Organizer } from '../../../commons/organizer';
import { SystemService } from '../../../services/system/system.service';
import { RecentBooking, recentBookings$ } from './reserve-booking.shared';

@Injectable()
export class ReserveBookingBll extends BaseBll {

  private loadingSubject = new BehaviorSubject<boolean>(true);
  isLoading$ = this.loadingSubject.asObservable();

  private calendarLoadingSubject = new Subject<boolean>();
  isCalendarLoading$ = this.calendarLoadingSubject.asObservable();

  private bookingsSubject = new BehaviorSubject<any>(null);
  bookings$ = this.bookingsSubject.asObservable();

  private areaBookedSlotsSubject = new BehaviorSubject<{}>(null);
  areaBookedSlots$ = this.areaBookedSlotsSubject.asObservable();

  private datesSubject: BehaviorSubject<[]> = new BehaviorSubject<[]>([]);
  dates$ = this.datesSubject.asObservable();

  private selectedDatesSubject: BehaviorSubject<any> = new BehaviorSubject<any>([]);
  selectedDates$ = this.selectedDatesSubject.asObservable();

  private daysConfigSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  bookingLimitDate = null;

  bookingLimitDateCount = null;

  advanceBookingDate = null;

  advanceBookingDateCount = null;

  calOptions: any = {};

  selectedMonth = new Date().getMonth() + 1;
  startTime = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format('HH:mm');
  endTime = this.moment().set('hour', 17).set('minute', 0).set('seconds', 0).format('HH:mm');
  disableWeeks = [0, 1, 2, 3, 4, 5, 6];
  Moment = extendMoment(this._moment as any);
  weeklyLimit: number = null;
  preSelectedDate: any;

  private monthPickerFormat = [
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

  private allBookings: any[];
  private bookingRestrictions: any;
  floorId: number;
  calDates: string[] = [];
  calendarError: boolean = false;
  areaTypeName: string;

  readonly wkstnTypes: string[];

  private editArea: boolean;

  organizer: Organizer;

  guest?: Organizer;

  private get organizerId(): string | null {
    return this.guest?.email || this.organizer?.UserId;
  }

  constructor(
    injector: Injector,
    system: SystemService,
    private translate: TranslateService
  ) {
    super(injector);
    this.wkstnTypes = system.workstations;
    this.storage.getLanguage().then((lang) => {
      if (lang) {
        this._moment.locale(lang.TranslationFile);
      }
    });
  }

  async getMyBookings(start, end): Promise<boolean> {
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
            if (this.isDestroyed) {
              return;
            }
            this.allBookings = res.data;
            resolve(true);
          }), 'myBookingsSub');
    });
  }

  async getCalendar(date, areaId, areaTypeId) {
    return new Promise(async (resolve, reject) => {
      const start = date + ' T00:00:00';
      const end = date + ' T23:59:59';
      const timezone = this.zoneName;
      let url: string = `booking/get-calendar?start=${start}&end=${end}&timeZone=${timezone}&areaId=${areaId}`;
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
          .subscribe({
            next: (res: any) => {
              if (this.isDestroyed) {
                return;
              }
              if (!this.allBookings) {
                return;
              }
              if (!this.calDates) {
                return;
              }
              res.calendar.forEach(cal => {
                this.allBookings.push({
                  startDateTime: cal.start.dateTime.replace('T', ' '),
                  endDateTime: cal.end.dateTime.replace('T', ' '),
                  timeZone: cal.start.timezone,
                  UID: cal.id,
                  areId: areaId,
                  areaTypeId: areaTypeId
                });
              });
              this.calDates.push(date);
              this.bookingsSubject.next(this.allBookings);
              resolve(true);
            },
            error: (err) => {
              switch (err.error?.statusCode) {
                case HttpStatusCode.BadRequest:
                  this.toast.presentToast(err.error?.message);
                  break;
                default:
                  this.toast.presentToast('Errors.issue-connecting-to-server');
                  break;
              }
              this.calendarError = true;
              reject(err);
            }
          }), 'getCalendarSub');
    });
  }

  async getDatesAvailability(month: number, floorID, dates: string[], areaId, isPreSelected?, areaTimeZone?: string) {

    this.floorId = floorID;

    await this.translateMonths()

    this.calendarLoadingSubject.next(true);

    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('FloorId', floorID);
      formData.append('month', month.toString());
      formData.append('AreaId', areaId);
      if (this.organizerId) {
        formData.append('organizer', this.organizerId);
      }

      const url: string = 'user/booking-restriction';
      this.addSubscription(
        this.api
          .post(url, formData)
          .pipe(take(1), finalize(() => {
            this.calendarLoadingSubject.next(false);
            this.loadingSubject.next(false);
          }))
          .subscribe((res: any) => {
            if (this.isDestroyed) {
              return;
            }
            this.bookingRestrictions = { ...res };
            const currentMoment = this.moment(this.moment().tz(areaTimeZone).format('YYYY-MM-DD'));
            this.advanceBookingDate = currentMoment.toDate();

            const advanceBookingDays: number = +res.building.advanceBookingdays;
            const bookingDays: number = +res.building.bookingDays;

            if (advanceBookingDays > 0) {
              this.advanceBookingDate = this.moment(currentMoment).add(advanceBookingDays - 1, 'days').toDate();
              this.advanceBookingDateCount = advanceBookingDays;
              dates = dates.filter((d) => { return this.moment(d).isAfter(this.moment(this.advanceBookingDate)) || d === this.moment(this.advanceBookingDate).format('YYYY-MM-DD') })
            }

            if (bookingDays > 0) {
              this.bookingLimitDate = this.moment().add(bookingDays - 1, 'days').toDate();
              this.bookingLimitDateCount = bookingDays;
            }

            if (res.userWeeklyLimit) {
              this.weeklyLimit = res.userWeeklyLimit;
            }

            if (res.weekdaysAllowed) {
              this.disableWeeks = [0, 1, 2, 3, 4, 5, 6];
              res.weekdaysAllowed.forEach((weekday: string) => {
                if (weekday == 'Sun')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 0);
                else if (weekday === 'Mon')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 1);
                else if (weekday === 'Tue')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 2);
                else if (weekday === 'Wed')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 3);
                else if (weekday === 'Thu')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 4);
                else if (weekday === 'Fri')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 5);
                else if (weekday === 'Sat')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 6);

              })
              dates = dates.filter((d: any) => !this.disableWeeks.includes(this.moment(d).day()));
            } else {
              this.disableWeeks = [];
            }
            this.datesSubject.next(res);
            this.generateAndManageDatesConfig(res, month, dates, isPreSelected, areaTimeZone);
            resolve(true);
          }, (error) => {
            reject()
            switch (error.error?.statusCode) {
              case HttpStatusCode.BadRequest:
                this.toast.presentToast(error.error?.message);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                break;
            }
          }), 'bookingRestrictionsSub');
    });
  }

  checkIfValidDate(selectedDate: any): any {
    let resolve = true;
    if (!this.bookingRestrictions.weekdaysAllowed.includes(this.moment(selectedDate).format('ddd'))) {
      resolve = false;
      const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate)
    }
    if (this.bookingRestrictions.datesBlocked && this.bookingRestrictions.datesBlocked.length > 0
      && this.bookingRestrictions.datesBlocked.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate);
    }
    if (this.bookingRestrictions.floorCapacity && this.bookingRestrictions.floorDates && this.bookingRestrictions.floorDates.length > 0
      && this.bookingRestrictions.floorDates.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate);
    }
    if (this.bookingRestrictions.userWeeklyLimit && this.bookingRestrictions.userWeeklyLimit < 7) {
      const startWeek = this.moment(selectedDate).startOf('week');
      const endWeek = this.moment(selectedDate).endOf('week');
      const weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));

      const floorBookedDates = [];
      this.bookingRestrictions.userBookedDates.forEach((date: any) => {
        if (this.allBookings.find(x => x.FloorId == this.floorId && (!x.organizer || x.organizer == this.organizer?.email)
          && this.moment(x.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(x.timeZone).format('YYYY-MM-DD') == date)) {
          floorBookedDates.push(date);
        }
      });

      let bookedCount = 0;
      weekRange.forEach((wr) => {
        if (this.bookingRestrictions.userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          bookedCount++;
        }
      })
      if (bookedCount >= this.bookingRestrictions.userWeeklyLimit) {
        if (Object.keys(this.bookingRestrictions.areaBookedDates).includes(selectedDate)) {
          resolve = true;
          const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
          return this.checkIfValidDate(newDate)
        } else {
          resolve = false;
          const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
          return this.checkIfValidDate(newDate);
        }
      }
    }

    if (resolve) {
      return selectedDate;
    }

  }

  generateAndManageDatesConfig(restrictions, month, selectedDates, isPreSelected?, areaTimeZone?: string) {

    let _daysConfig: any[] = [];
    const validRange = {
      start: this.advanceBookingDate,
      end: this.bookingLimitDate
    };

    //#region Disable Dates
    const prevMonth = this.generatePreviousMonthDates(month)
    const nextMonth = this.generateNextMonthDates(month)
    const disableDatesList = prevMonth.concat(nextMonth)
    _daysConfig = this.disableDates(_daysConfig, disableDatesList, restrictions.userBookedDates)
    //#endregion Disable Dates

    if (areaTimeZone) {
      const currentDate = this.moment(this.moment().tz(areaTimeZone).format('YYYY-MM-DD'));
      if (this.moment().isBefore(currentDate)) {
        this.addToDaysConfig(_daysConfig, [this.moment().format('YYYY-MM-DD')], true, 'cal-limit-highlight');
      }
    }

    //#region Taken checks
    if (restrictions.areaBookedDates) {
      this.areaBookedSlotsSubject.next(restrictions.areaBookedDates);
      let areaBookedDates = Object.keys(restrictions.areaBookedDates);
      areaBookedDates = areaBookedDates.filter((d) => { return !this.moment(d).startOf('day').isSame(this.moment(this.preSelectedDate).startOf('day')) });
      const disable = areaBookedDates.filter((d) => { return this.disableWeeks.includes(this.moment(d).day()) });
      const enable = areaBookedDates.filter((d) => { return !this.disableWeeks.includes(this.moment(d).day()) });
      this.addToDaysConfig(_daysConfig, disable, true, 'cal-full-highlight');
      this.addToDaysConfig(_daysConfig, enable, true, 'cal-full-highlight');
    }
    //#endregion Taken checks

    //#region Is Full Checks
    if (restrictions.floorCapacity && restrictions.floorDates && restrictions.floorDates.length > 0) {
      selectedDates = selectedDates.filter((d) => { if (!restrictions.floorDates.includes(d)) return true })
      //this.selectedDates = selectedDates
      //this.selectedDates.next(selectedDates)
      this.addToDaysConfig(_daysConfig, restrictions.floorDates, true, 'cal-full-highlight');
    }
    //#endregion Is Full Checks

    //#region Dates blocked
    if (restrictions.datesBlocked && restrictions.datesBlocked.length > 0) {
      selectedDates = selectedDates.filter((d) => { if (!restrictions.datesBlocked.includes(d)) return true })
      //this.selectedDates.next(selectedDates)
      this.addToDaysConfig(_daysConfig, restrictions.datesBlocked, true, '');
    }
    //#endregion Dates Blocked

    //#region Booked Dates
    if (restrictions.userBookedDates) {
      const disbaleBookedDates = restrictions.userBookedDates.filter((d) => { return this.disableWeeks.includes(this.moment(d).day()) })
      const enableBookedDates = restrictions.userBookedDates.filter((d) => { return !this.disableWeeks.includes(this.moment(d).day()) })
      this.addToDaysConfig(_daysConfig, disbaleBookedDates, true, 'cal-booked-highlight');
      this.addToDaysConfig(_daysConfig, enableBookedDates, false, 'cal-booked-highlight');
    }
    //#endregion Booked Dates

    //#region Disable Dates based on Weekly Limit Check
    if (restrictions.userWeeklyLimit && restrictions.userWeeklyLimit < 7) {

      //All weeks of month check
      const start = this.moment().month(month - 1).startOf('month');
      const end = this.moment().month(month - 1).endOf('month');
      const _weeks = Array.from(this.Moment.range(start, end).by('week'));
      if (_weeks.length < 5) {
        _weeks.push(_weeks[_weeks.length - 1].clone().add(7, 'days'));
      }

      const floorBookedDates: any[] = [];
      restrictions.userBookedDates.forEach((date: any) => {
        if (this.allBookings.find(x => x.FloorId == this.floorId && (!x.organizer || x.organizer == this.organizer?.email)
          && this.moment(x.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(x.timeZone).format('YYYY-MM-DD') == date)) {
          floorBookedDates.push(date);
        }
      });

      _weeks.forEach(w => {
        const startWeek = this.moment(w).startOf('week');
        const endWeek = this.moment(w).endOf('week');
        const weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));

        const totalSumw = this.generateCountForWeeklyLimit(weekRange, floorBookedDates, Object.keys(restrictions.areaBookedDates), selectedDates, restrictions.userWeeklyLimit, isPreSelected);
        if (totalSumw >= restrictions.userWeeklyLimit) {
          const range = []
          weekRange.forEach((wr) => {
            if (!floorBookedDates.includes(wr.format('YYYY-MM-DD')) && !selectedDates.includes(wr.format('YYYY-MM-DD'))) {
              range.push(wr);
            }
          })
          // _daysConfig.find
          this.addToDaysConfig(_daysConfig, range, true, 'cal-limit-highlight', 'Limit');
          //_daysConfig = this.disableBookedDates(_daysConfig, otherBookedDates, weekRange, selectedDates)
        }
      })

      //End All weeks of month check

    }

    //APD-3803
    if (!this.editArea) { //APD-3855
      this.allBookings.forEach(booking => {
        if (!booking.organizer || booking.organizer == this.organizer?.email) {
          const startMoment = this._moment.utc(booking.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(booking.timeZone);
          const endMoment = this._moment.utc(booking.endDateTime, 'YYYY-MM-DD HH:mm:ss').tz(booking.timeZone);
          const d = startMoment.format('YYYY-MM-DD'), startTime = startMoment.format('HH:mm'), endTime = endMoment.format('HH:mm');

          const areaTypeName = (this.areaTypeName || '').toLowerCase();
          const bookingAreaTypeName = (booking.areaTypeName || '').toLowerCase();
          const check1: boolean = this.wkstnTypes.includes(areaTypeName);
          const check2: boolean = this.wkstnTypes.includes(bookingAreaTypeName);

          if ((check1 && check2) || areaTypeName == bookingAreaTypeName) {
            const startComparison = this._moment(startTime, 'HH:mm').isSameOrAfter(this._moment(this.startTime, 'HH:mm')) && this._moment(startTime, 'HH:mm').isBefore(this._moment(this.endTime, 'HH:mm'))
              || this._moment(this.startTime, 'HH:mm').isSameOrAfter(this._moment(startTime, 'HH:mm')) && this._moment(this.startTime, 'HH:mm').isBefore(this._moment(endTime, 'HH:mm'));
            const endComparison = this._moment(endTime, 'HH:mm').isAfter(this._moment(this.startTime, 'HH:mm')) && this._moment(endTime, 'HH:mm').isBefore(this._moment(this.endTime, 'HH:mm'))
              || this._moment(this.endTime, 'HH:mm').isAfter(this._moment(startTime, 'HH:mm')) && this._moment(this.endTime, 'HH:mm').isBefore(this._moment(endTime, 'HH:mm'));
            if (startComparison || endComparison) {
              this.addToDaysConfig(_daysConfig, [this._moment(d)], true, 'cal-full-highlight');
            }
          }
        }
      });
    }

    //#region Disable Dates based on Booking Limit and Advance Booking Days
    _daysConfig.forEach((dc, i) => {
      if (dc.cssClass === 'cal-booked-highlight' || dc.cssClass === 'cal-full-highlight') {

        if (this.moment(dc.date).isBefore(this.moment(this.advanceBookingDate).subtract(1, 'day'))) {
          _daysConfig[i].disable = true;
        }
        if (this.moment(dc.date).isAfter(this.moment(this.bookingLimitDate))) {
          _daysConfig[i].disable = true;
        }
        disableDatesList.forEach((d) => {
          if (this.moment(d).startOf('day').isSame(this.moment(dc.date).startOf('day'))) {
            _daysConfig[i].disable = true;
          }
        })
      }
      if (this.moment(dc.date).isBefore(this.moment().subtract(1, 'day'))) {
        _daysConfig[i].disable = true;
      }

      if (this.moment(dc.date).isBefore(this.moment(this.advanceBookingDate))) {
        _daysConfig[i].disable = true;
      }
    });

    //#endregion Disable Dates based on Booking Limit and Advance Booking Days

    //#endregion Disable Dates based on Weekly Limit Check

    // Store days config for FullCalendar conversion
    this.calOptions = {
      daysConfig: _daysConfig,
      validRange: validRange,
      hiddenDays: this.disableWeeks
    };
    this.daysConfigSubject.next(_daysConfig);
  }

  async translateMonths() {
    for (let i = 0; i < 12; i++) {
      await this.translate.get(this.monthPickerFormat[i]).toPromise().then((res: string) => {
        this.monthPickerFormat[i] = res;
      });
    }
  }

  generatePreviousMonthDates(month) {
    const firstDayofStartWeek = this.moment(this.moment().month(month - 1).startOf('month')).startOf('week');
    const lastDayofStartWeek = this.moment(this.moment().month(month - 1).startOf('month')).endOf('week');
    const firstWeekRange = Array.from(this.Moment.range(firstDayofStartWeek, lastDayofStartWeek).by('day'));
    return firstWeekRange.filter((d) => { return this.moment(d, 'YYYY-MM-DD').get('month') === month - 2 })
  }

  generateNextMonthDates(month) {
    const firstDayofEndWeek = this.moment(this.moment().month(month - 1).endOf('month')).startOf('week');
    const lastDayofEndWeek = this.moment(this.moment().month(month - 1).endOf('month')).endOf('week');
    const lastWeekRange = Array.from(this.Moment.range(firstDayofEndWeek, lastDayofEndWeek).by('day'));
    return lastWeekRange.filter((d) => { return this.moment(d, 'YYYY-MM-DD').get('month') === month })
  }

  // Add configured dates to days config
  addToDaysConfig(daysConfig, dates, disable: boolean, cssClass: string, subTitle?: string) {
    dates.forEach(d => {
      const prevConfig = daysConfig.find(item => item.date.format('YYYY-MM-DD') == this.moment(d, 'YYYY-MM-DD').format('YYYY-MM-DD'));
      if (prevConfig) {
        prevConfig.subTitle = subTitle ? subTitle : '';
        prevConfig.disable = this.disableWeeks.includes(this.moment(d).day()) ? true : disable;
        prevConfig.cssClass = cssClass;
      } else {
        daysConfig.push({
          date: this.moment(d, 'YYYY-MM-DD'),
          subTitle: subTitle ? subTitle : '',
          disable: this.disableWeeks.includes(this.moment(d).day()) ? true : disable,
          cssClass: cssClass
        });
      }
    });
  }

  // Add configured dates to days config
  disableBookedDates(daysConfig, bookedDates, weekRange, selectedDates) {
    weekRange.forEach(wr => {
      if (bookedDates && bookedDates.includes(this.moment(wr).format('YYYY-MM-DD')) && !selectedDates.includes(wr.format('YYYY-MM-DD'))) {
        const index = daysConfig.findIndex((d) => {
          return this.moment(wr, 'YYYY-MM-DD').isSame(d.date)
        })
        daysConfig.splice(index, 1)
        daysConfig.push({
          date: this.moment(wr, 'YYYY-MM-DD'),
          disable: true,
          cssClass: 'cal-booked-highlight'
        });
      }
    });
    return daysConfig
  }

  disableDates(daysConfig, dates, bookedDates) {
    dates.forEach(d => {
      if (!bookedDates.includes(this.moment(d).format('YYYY-MM-DD'))) {
        daysConfig.push({
          date: this.moment(d),
          disable: true
        });
      }
    });
    return daysConfig
  }

  generateCountForWeeklyLimit(weekRange, userBookedDates, _areaBookedDates, selectedDates, weeklyLimit, isPreSelected?) {
    let bookingCount = 0;
    let selectedCount = 0;

    weekRange.forEach(wr => {
      if (selectedDates && selectedDates.length > 0) {
        if (selectedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          selectedCount++;
        }
      }
      if (userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
        bookingCount++;
      }

      userBookedDates.forEach(bd => {
        if (this.moment(bd).startOf('day').isSame(this.moment(wr).startOf('day'))) {
          if (selectedDates && selectedDates.length > 0) {
            if (selectedDates.includes(this.moment(bd).format('YYYY-MM-DD'))) {
              selectedCount--;
            }
          }
        }
      });
    })

    if (bookingCount >= weeklyLimit) {
      if (isPreSelected) {
        const index = selectedDates.findIndex((sd) => { return weekRange.find((wr) => { return wr.format('YYYY-MM-DD') === sd && !userBookedDates.includes(sd) }) })
        if (index !== -1) {
          selectedDates.splice(index, 1);
        }
      }
    }
    return bookingCount + selectedCount;
  }

  async getAreaDetails(areaId: string, editArea?: boolean, source?: string): Promise<any> {
    this.editArea = editArea;
    // this.loadingSubject.next(true);
    return new Promise(async (resolve, _reject) => {
      let url: string = `assets/get-area?areaId=${areaId}`;
      if (source != 'favorite') {
        url += `&date=${this.moment(this.preSelectedDate).format('YYYY-MM-DD')}`;
      }
      if (this.organizerId && !editArea) {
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
            if (this.isDestroyed) {
              return;
            }
            const data = res.data;
            if (!data.o365_name) {
              this.loadingSubject.next(false);
              this.toast.presentToast(res.message);
            }
            resolve(data);
          }, (error) => {
            switch (error.error?.statusCode) {
              case HttpStatusCode.BadRequest:
                this.toast.presentToast(error.error?.message);
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server');
                break;
            }
          }));
    });
  }

  reserveSlot(areaId: any, dates: any[], startTime: string, endTime: string, modal: ModalController) {
    this.loadingSubject.next(true);
    const recentBookings: RecentBooking[] = [];
    const formData = new FormData();
    formData.append('areaId', areaId);
    dates.forEach((d: string, index) => {
      const date = this.moment(d).format('YYYY-MM-DD');
      startTime = this.moment(startTime, 'hh:mm A').format('HH:mm:ss');
      endTime = this.moment(endTime, 'hh:mm A').format('HH:mm:ss');
      formData.append(`dates[${index}][start]`, this.moment(date + ' ' + startTime).format('YYYY-MM-DDTHH:mm:ss'));
      formData.append(`dates[${index}][end]`, this.moment(date + ' ' + endTime).format('YYYY-MM-DDTHH:mm:ss'));
      formData.append('timeZone', this.zoneName);

      const recentBooking: RecentBooking = { areaId, date };
      recentBookings.push(recentBooking);
    });

    if (this.guest) {
      formData.append('isGuest', '1');
      formData.append('organizer', this.guest.email);
    } else if (this.organizer) {
      formData.append('organizer', this.organizer.email);
    }

    const url: string = 'booking/create-event';
    this.addSubscription(
      this.api
        .post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            recentBookings$.next(recentBookings);
            this.toast.presentToast('Success.successfull-booking', 2000, 'success');
            modal.dismiss();
          } else {
            this.toast.presentToast('Errors.try-again', 2000, 'info');
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
            case HttpStatusCode.NotFound:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }), 'createBookingSub');
  }

  deleteBooking(editAreaId: string, UID: string, areaId: string, selectedDates, startTime, endTime, modal: ModalController): void {
    const formData = new FormData();
    formData.append('areaId', editAreaId);
    formData.append('UID', UID);
    const url: string = 'booking/delete-event';
    this.addSubscription(
      this.api
        .post(url, formData)
        .pipe(
          take(1),
          catchError((error: any) => {
            this.loadingSubject.next(false);
            return throwError(() => error);
          })
        )
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            this.reserveSlot(areaId, selectedDates, startTime, endTime, modal);
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }), 'deleteBookingSub');
  }

  deleteGeneralAdmission(Id, area_Id, selectedDates, startTime, endTime, modal: ModalController): void {
    const formData = new FormData();
    formData.append('Id', Id);
    const url: string = 'booking/delete-general-admission';
    this.addSubscription(
      this.api
        .post(url, formData)
        .pipe(
          take(1),
          catchError((error: any) => {
            this.loadingSubject.next(false);
            return throwError(() => error);
          })
        )
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            this.reserveSlot(area_Id, selectedDates, startTime, endTime, modal);
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }), 'deleteGASub');
  }

  // Date class function for mat-calendar
  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    // Only apply classes in month view
    if (view !== 'month') {
      return '';
    }
    const dateString = this.moment(cellDate).format('YYYY-MM-DD');

    // Find the day configuration for this date
    const dayConfig = this.calOptions.daysConfig?.find(config =>
      this.moment(config.date).format('YYYY-MM-DD') === dateString
    );

    if (dayConfig) {
      return dayConfig.cssClass || '';
    }

    return '';
  }

  filterDates = (date: Date | null): boolean => {
    if (!date) return false;

    // Check if date is today or later (basic filter)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (date < today) { return false; }
    if (date > this.bookingLimitDate) { return false; }

    // Check daysConfig for specific date restrictions
    const dateString = this.moment(date).format('YYYY-MM-DD');
    const dayConfig = this.calOptions.daysConfig?.find(config =>
      this.moment(config.date).format('YYYY-MM-DD') === dateString
    );
    // If date has a configuration and is marked as disabled, filter it out
    if (dayConfig) {
      return dayConfig.disable ? false : true;
    }
    return true;
  };

}
