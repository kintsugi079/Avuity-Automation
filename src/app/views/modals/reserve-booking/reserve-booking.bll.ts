import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { MatCalendarCellClassFunction } from '@angular/material/datepicker';
import { ModalController } from '@ionic/angular';
import { TranslateService } from '@ngx-translate/core';
import { extendMoment } from 'moment-range';
import { BehaviorSubject, catchError, finalize, lastValueFrom, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { Language } from '../../../commons/i18n.model';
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

  private daysConfigSubject: BehaviorSubject<any> = new BehaviorSubject<any>(null);

  private bookingLimitDate: any;

  bookingLimitDateCount: number;

  private advanceBookingDate: any;

  advanceBookingDateCount: number;

  calOptions: any = {};

  selectedMonth: number = new Date().getMonth() + 1;

  startTime: string = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format('HH:mm');

  endTime: string = this.moment().set('hour', 17).set('minute', 0).set('seconds', 0).format('HH:mm');

  disableWeeks = [0, 1, 2, 3, 4, 5, 6];

  Moment = extendMoment(this._moment as any);

  weeklyLimit: number;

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

  calDates: string[] = [];

  calendarError: boolean;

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
    this.storage.getLanguage().then((lang: Language) => {
      if (lang) {
        this._moment.locale(lang.TranslationFile);
      }
    });
  }

  async getMyBookings(start: any, end: any): Promise<boolean> {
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
            // this.allBookings.forEach((x, i) => { // Test code
            //   if (i == 0) {
            //     x.startDateTime = "2025-10-26 13:30:00"
            //   }
            //   else if (i == 1) {
            //     x.startDateTime = "2025-10-27 13:30:00"
            //   }
            // });
            resolve(true);
          }), 'myBookingsSub');
    });
  }

  async getCalendar(date: any, areaId: string, areaTypeId: string): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const start = date + ' T00:00:00';
      const end = date + ' T23:59:59';
      let url: string = `booking/get-calendar?start=${start}&end=${end}&timeZone=${this.zoneName}&areaId=${areaId}`;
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
              res.calendar.forEach((cal: any) => {
                this.allBookings.push({
                  startDateTime: cal.start.dateTime.replace('T', ' '),
                  endDateTime: cal.end.dateTime.replace('T', ' '),
                  timeZone: cal.start.timezone,
                  UID: cal.id,
                  areaId,
                  areaTypeId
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

  async getDatesAvailability(month: number, floorId: string, dates: string[], areaId: string, isPreSelected?: boolean, areaTimeZone?: string) {

    await this.translateMonths()

    this.calendarLoadingSubject.next(true);

    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('FloorId', floorId);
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
              dates = dates.filter((d) => this.moment(d).isAfter(this.moment(this.advanceBookingDate)) || d == this.moment(this.advanceBookingDate).format('YYYY-MM-DD'));
            }

            if (bookingDays > 0) {
              this.bookingLimitDate = this.moment().add(bookingDays - 1, 'days').toDate();
              this.bookingLimitDateCount = bookingDays;
            }

            const weeklyLimit: number = res.userWeeklyLimit;
            if (weeklyLimit) {
              this.weeklyLimit = weeklyLimit;
            }

            if (res.weekdaysAllowed) {
              this.disableWeeks = [0, 1, 2, 3, 4, 5, 6];
              res.weekdaysAllowed.forEach((weekday: string) => {
                if (weekday == 'Sun')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 0);
                else if (weekday == 'Mon')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 1);
                else if (weekday == 'Tue')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 2);
                else if (weekday == 'Wed')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 3);
                else if (weekday == 'Thu')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 4);
                else if (weekday == 'Fri')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 5);
                else if (weekday == 'Sat')
                  this.disableWeeks = this.disableWeeks.filter(w => w != 6);

              })
              dates = dates.filter((d: any) => !this.disableWeeks.includes(this.moment(d).day()));
            } else {
              this.disableWeeks = [];
            }
            this.datesSubject.next(res);
            this.generateAndManageDatesConfig(month, dates, isPreSelected, areaTimeZone);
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
    const res = this.bookingRestrictions;
    let resolve = true;

    if (!res.weekdaysAllowed.includes(this.moment(selectedDate).format('ddd'))) {
      resolve = false;
      const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate)
    }

    if (res.datesBlocked?.length > 0
      && res.datesBlocked.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate);
    }

    if (res.floorCapacity && res.floorDates?.length > 0
      && res.floorDates.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate);
    }

    if (this.weeklyLimit < 7) {
      const startWeek = this.moment(selectedDate).startOf('week');
      const endWeek = this.moment(selectedDate).endOf('week');
      const weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));

      const floorBookedDates = [];
      res.userBookedDates.forEach((date: any) => {
        if (this.allBookings.find(x => (!x.organizer || x.organizer == this.organizer?.email)
          && this.moment(x.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(x.timeZone).format('YYYY-MM-DD') == date)) {
          floorBookedDates.push(date);
        }
      });

      let bookedCount: number = 0;
      weekRange.forEach((wr) => {
        if (res.userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          bookedCount++;
        }
      });

      if (bookedCount >= this.weeklyLimit) {
        if (Object.keys(res.areaBookedDates).includes(selectedDate)) {
          resolve = true;
        } else {
          resolve = false;
        }
        const newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
        return this.checkIfValidDate(newDate);
      }
    }

    if (resolve) {
      return selectedDate;
    }

  }

  generateAndManageDatesConfig(month: number, selectedDates: any[], isPreSelected?: boolean, areaTimeZone?: string) {

    const brs = this.bookingRestrictions;

    let _daysConfig: any[] = [];
    const validRange = {
      start: this.advanceBookingDate,
      end: this.bookingLimitDate
    };

    //#region Disable Dates
    const prevMonth = this.generatePreviousMonthDates(month);
    const nextMonth = this.generateNextMonthDates(month);
    const disableDatesList = prevMonth.concat(nextMonth);
    _daysConfig = this.disableDates(_daysConfig, disableDatesList, brs.userBookedDates);
    //#endregion Disable Dates

    if (areaTimeZone) {
      const currentDate = this.moment(this.moment().tz(areaTimeZone).format('YYYY-MM-DD'));
      if (this.moment().isBefore(currentDate)) {
        this.addToDaysConfig(_daysConfig, [this.moment().format('YYYY-MM-DD')], true, 'cal-limit-highlight');
      }
    }

    //#region Taken checks
    if (brs.areaBookedDates) {
      this.areaBookedSlotsSubject.next(brs.areaBookedDates);
      let areaBookedDates = Object.keys(brs.areaBookedDates);
      areaBookedDates = areaBookedDates.filter((d) => !this.moment(d).startOf('day').isSame(this.moment(this.preSelectedDate).startOf('day')));
      const disable = areaBookedDates.filter((d) => this.disableWeeks.includes(this.moment(d).day()));
      const enable = areaBookedDates.filter((d) => !this.disableWeeks.includes(this.moment(d).day()));
      this.addToDaysConfig(_daysConfig, disable, true, 'cal-full-highlight');
      this.addToDaysConfig(_daysConfig, enable, true, 'cal-full-highlight');
    }
    //#endregion Taken checks

    //#region Is Full Checks
    if (brs.floorCapacity && brs.floorDates?.length > 0) {
      selectedDates = selectedDates.filter((d: any) => !brs.floorDates.includes(d));
      this.addToDaysConfig(_daysConfig, brs.floorDates, true, 'cal-full-highlight');
    }
    //#endregion Is Full Checks

    //#region Dates blocked
    if (brs.datesBlocked?.length > 0) {
      selectedDates = selectedDates.filter((d: any) => !brs.datesBlocked.includes(d))
      this.addToDaysConfig(_daysConfig, brs.datesBlocked, true);
    }
    //#endregion Dates Blocked

    //#region Booked Dates
    if (brs.userBookedDates) {
      const disbaleBookedDates = brs.userBookedDates.filter((d: any) => this.disableWeeks.includes(this.moment(d).day()));
      const enableBookedDates = brs.userBookedDates.filter((d: any) => !this.disableWeeks.includes(this.moment(d).day()));
      this.addToDaysConfig(_daysConfig, disbaleBookedDates, true, 'cal-booked-highlight');
      this.addToDaysConfig(_daysConfig, enableBookedDates, false, 'cal-booked-highlight');
    }
    //#endregion Booked Dates

    //#region Disable Dates based on Weekly Limit Check
    if (this.weeklyLimit < 7) {

      //All weeks of month check
      const start = this.moment().month(month - 1).startOf('month');
      const end = this.moment().month(month - 1).endOf('month');
      const _weeks = Array.from(this.Moment.range(start, end).by('week'));
      if (_weeks.length < 5) {
        _weeks.push(_weeks[_weeks.length - 1].clone().add(7, 'days'));
      }

      // brs.userBookedDates.push("2025-10-26"); // test code
      // brs.userBookedDates.push("2025-10-27"); // test code

      const floorBookedDates: any[] = [];
      brs.userBookedDates.forEach((date: any) => {
        if (this.allBookings.find(x => (!x.organizer || x.organizer == this.organizer?.email)
          && this.moment(x.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(x.timeZone).format('YYYY-MM-DD') == date)) {
          floorBookedDates.push(date);
        }
      });

      _weeks.forEach(w => {
        const startWeek = this.moment(w).startOf('week');
        const endWeek = this.moment(w).endOf('week');
        const weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));

        const totalSumw = this.generateCountForWeeklyLimit(weekRange, floorBookedDates, selectedDates, isPreSelected);
        console.log('totalSumw', totalSumw);
        if (totalSumw >= this.weeklyLimit) {
          const range = [];
          weekRange.forEach((wr) => {
            const wrd = wr.format('YYYY-MM-DD');
            if (!floorBookedDates.includes(wrd) && !selectedDates.includes(wrd)) {
              range.push(wr);
            }
          })
          this.addToDaysConfig(_daysConfig, range, true, 'cal-limit-highlight', 'Limit');
        }
      })
      //End All weeks of month check
    }

    //APD-3803
    if (!this.editArea) { //APD-3855
      this.allBookings.forEach(booking => {
        if (!booking.organizer || booking.organizer == this.organizer?.email) {
          const areaTypeName = (this.areaTypeName || '').toLowerCase();
          const bookingAreaTypeName = (booking.areaTypeName || '').toLowerCase();
          const check1: boolean = this.wkstnTypes.includes(areaTypeName);
          const check2: boolean = this.wkstnTypes.includes(bookingAreaTypeName);

          if ((check1 && check2) || areaTypeName == bookingAreaTypeName) {
            const startMoment = this._moment.utc(booking.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(booking.timeZone);
            const endMoment = this._moment.utc(booking.endDateTime, 'YYYY-MM-DD HH:mm:ss').tz(booking.timeZone);
            const d = startMoment.format('YYYY-MM-DD');
            const startTime = startMoment.format('HH:mm');
            const endTime = endMoment.format('HH:mm');

            const st1 = this._moment(startTime, 'HH:mm');
            const et1 = this._moment(endTime, 'HH:mm');
            const st2 = this._moment(this.startTime, 'HH:mm');
            const et2 = this._moment(this.endTime, 'HH:mm');

            const startComparison = st1.isSameOrAfter(st2) && st1.isBefore(et2) || st2.isSameOrAfter(st1) && st2.isBefore(et1);
            const endComparison = et1.isAfter(st2) && et1.isBefore(et2) || et2.isAfter(st1) && et2.isBefore(et1);
            if (startComparison || endComparison) {
              this.addToDaysConfig(_daysConfig, [this._moment(d)], true, 'cal-full-highlight');
            }
          }
        }
      });
    }

    //#region Disable Dates based on Booking Limit and Advance Booking Days
    _daysConfig.forEach((dc, i) => {
      if (dc.cssClass == 'cal-booked-highlight' || dc.cssClass == 'cal-full-highlight') {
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

  private async translateMonths(): Promise<void> {
    for (let i = 0; i < 12; i++) {
      const obs = this.translate.get(this.monthPickerFormat[i]);
      await lastValueFrom(obs).then((res: string) => {
        this.monthPickerFormat[i] = res;
      });
    }
  }

  private generatePreviousMonthDates(month: number): any[] {
    const firstDayofStartWeek = this.moment(this.moment().month(month - 1).startOf('month')).startOf('week');
    const lastDayofStartWeek = this.moment(this.moment().month(month - 1).startOf('month')).endOf('week');
    const firstWeekRange = Array.from(this.Moment.range(firstDayofStartWeek, lastDayofStartWeek).by('day'));
    return firstWeekRange.filter((d) => this.moment(d).get('month') == month - 2);
  }

  private generateNextMonthDates(month: number): any[] {
    const firstDayofEndWeek = this.moment(this.moment().month(month - 1).endOf('month')).startOf('week');
    const lastDayofEndWeek = this.moment(this.moment().month(month - 1).endOf('month')).endOf('week');
    const lastWeekRange = Array.from(this.Moment.range(firstDayofEndWeek, lastDayofEndWeek).by('day'));
    return lastWeekRange.filter((d) => this.moment(d).get('month') == month);
  }

  // Add configured dates to days config
  private addToDaysConfig(daysConfig: any[], dates: any[], disable: boolean, cssClass?: string, subTitle?: string) {
    dates.forEach(d => {
      const prevConfig = daysConfig.find((x: any) => x.date.format('YYYY-MM-DD') == this.moment(d, 'YYYY-MM-DD').format('YYYY-MM-DD'));
      if (prevConfig) {
        prevConfig.subTitle = subTitle || '';
        prevConfig.disable = this.disableWeeks.includes(this.moment(d).day()) ? true : disable;
        prevConfig.cssClass = cssClass;
      } else {
        daysConfig.push({
          date: this.moment(d, 'YYYY-MM-DD'),
          subTitle: subTitle || '',
          disable: this.disableWeeks.includes(this.moment(d).day()) ? true : disable,
          cssClass
        });
      }
    });
  }

  private disableDates(daysConfig: any[], dates: any[], bookedDates: any[]) {
    dates.forEach(d => {
      if (!bookedDates.includes(this.moment(d).format('YYYY-MM-DD'))) {
        daysConfig.push({
          date: this.moment(d),
          disable: true
        });
      }
    });
    return daysConfig;
  }

  private generateCountForWeeklyLimit(weekRange: any[], userBookedDates: string[], selectedDates: string[], isPreSelected?: boolean): number {
    let bookingCount: number = 0;
    let selectedCount: number = 0;

    console.log(userBookedDates, selectedDates);

    weekRange.forEach(wr => {
      if (selectedDates?.length > 0) {
        if (selectedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          selectedCount++;
        }
      }

      if (userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
        bookingCount++;
      }

      if (selectedDates?.length > 0) {
        userBookedDates.forEach(bd => {
          if (this.moment(bd).startOf('day').isSame(this.moment(wr).startOf('day'))) {
            if (selectedDates.includes(this.moment(bd).format('YYYY-MM-DD'))) {
              selectedCount--;
            }
          }
        });
      }
    });

    if (bookingCount >= this.weeklyLimit) {
      if (isPreSelected) {
        const index = selectedDates.findIndex((sd) => weekRange.find((wr) => wr.format('YYYY-MM-DD') == sd && !userBookedDates.includes(sd)));
        if (index !== -1) {
          selectedDates.splice(index, 1);
        }
      }
    }
    console.log(bookingCount, selectedCount);
    return bookingCount + selectedCount;
  }

  async getAreaDetails(areaId: string, editArea?: boolean, source?: string): Promise<any> {
    this.editArea = editArea;
    // this.loadingSubject.next(true);
    return new Promise((resolve, _reject) => {
      let url: string = `assets/get-area?areaId=${areaId}`;
      if (source != 'favorite') {
        url += `&date=${this.moment(this.preSelectedDate).format('YYYY-MM-DD')}`;
      }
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

  deleteBooking(editAreaId: string, UID: string, areaId: string, selectedDates: any[], startTime: string, endTime: string, modal: ModalController): void {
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

  deleteGeneralAdmission(Id: string, areaId: string, selectedDates: any[], startTime: string, endTime: string, modal: ModalController): void {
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
        }), 'deleteGASub');
  }

  // Date class function for mat-calendar
  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    // Only apply classes in month view
    if (view != 'month') {
      return '';
    }
    const dateString = this.moment(cellDate).format('YYYY-MM-DD');

    // Find the day configuration for this date
    const dayConfig = this.calOptions.daysConfig?.find((config: any) =>
      this.moment(config.date).format('YYYY-MM-DD') == dateString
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
    if (date < today) {
      return false;
    }
    if (date > this.bookingLimitDate) {
      return false;
    }

    // Check daysConfig for specific date restrictions
    const dateString = this.moment(date).format('YYYY-MM-DD');
    const dayConfig = this.calOptions.daysConfig?.find((config: any) =>
      this.moment(config.date).format('YYYY-MM-DD') == dateString
    );
    // If date has a configuration and is marked as disabled, filter it out
    if (dayConfig) {
      return dayConfig.disable ? false : true;
    }
    return true;
  };

}
