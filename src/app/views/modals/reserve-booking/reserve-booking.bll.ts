import { Injectable, Injector } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { CalendarOptions } from '@fullcalendar/core';
import { extendMoment } from 'moment-range';
import { BehaviorSubject, finalize, Observable, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { AreaDetails } from './reserve-booking.model';
import { RecentBooking, recentBookings$ } from './reserve-booking.shared';
import moment from 'moment-timezone';

interface CustomCalendarOptions extends CalendarOptions {
  daysConfig?: any[];
  pickMode?: 'multi' | 'single';
}

@Injectable()
export class ReserveBookingBll extends BaseBll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isCalendarLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private areaDetails: BehaviorSubject<AreaDetails> = new BehaviorSubject<AreaDetails>(null);
  private editAreaDetails: BehaviorSubject<AreaDetails> = new BehaviorSubject<AreaDetails>(null);
  private bookings: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private areaBookedSlots: BehaviorSubject<{}> = new BehaviorSubject<{}>(null);
  bookingLimitDate = null;
  bookingLimitDateCount = null;
  advanceBookingDate = null;
  advanceBookingDateCount = null;
  cal_options: CustomCalendarOptions = {};
  selectedMonth = new Date().getMonth() + 1;
  startTime = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format('HH:mm');
  endTime = this.moment().set('hour', 17).set('minute', 0).set('seconds', 0).format('HH:mm');
  disableWeeks = [0, 1, 2, 3, 4, 5, 6];
  Moment = extendMoment((moment as any).default || moment);
  weeklyLimit: number = null;
  preSelectedDate: any;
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
  ]
  private dates: BehaviorSubject<[]> = new BehaviorSubject<[]>([]);
  public selectedDates: BehaviorSubject<any> = new BehaviorSubject<any>([]);
  allBookings: any[];
  bookingRestrictions: any;
  floorId: number;
  calDates: string[] = [];
  calendarError: boolean = false;
  areaTypeName;
  wkstnTypes = [];
  editAreaId: string = '';

  constructor(
    injector: Injector,
    private translate: TranslateService
  ) {
    super(injector);
    this.storage.getLanguage().then((lang) => {
      if (lang) {
        this._moment.locale(lang.TranslationFile)
      }
    })
  }

  async getMyBookings(start, end, timezone, organizer) {
    return new Promise(async (resolve, reject) => {

      let url: string = `booking/my-bookings?start=${start}&end=${end}&timeZone=${timezone}`;
      if (organizer)
        url += `&organizer=${organizer.UserId}`
      this.api.get(url).pipe(take(1)).subscribe((res: any) => {
        //this.bookings.next(res.data);
        this.allBookings = res.data;
        resolve(true)
      })
    })
  }

  async getCalendar(date, areaId, areaTypeId) {
    return new Promise(async (resolve, reject) => {
      let start = date + ' T00:00:00';
      let end = date + ' T23:59:59';
      let timezone = this.zoneName;
      let url: string = `booking/get-calendar?start=${start}&end=${end}&timeZone=${timezone}&areaId=${areaId}`;
      this.api.get(url).pipe(take(1)).subscribe({
        next: (res: any) => {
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
          this.bookings.next(this.allBookings);
          resolve(true);
        },
        error: (err) => {
          switch (err.error?.statusCode) {
            case 400:
              this.toast.presentToast(err.error?.message, 5000);
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              break;
          }
          this.calendarError = true;
          reject(err);
        }
      });
    });
  }

  async getWkstnTypes() {
    return new Promise(async (resolve, reject) => {
      let wkstNames = await this.storage.getWkstnNames();
      if (wkstNames) {
        resolve(wkstNames);
      } else {
        let url: string = 'assets/get-workstation-types';
        this.api.get(url).pipe(take(1)).subscribe((res: any) => {
          this.storage.saveWkstnNames(res);
          resolve(res)
        });
      }
    });
  }


  public async getDatesAvailability(month: number, floorID, dates: string[], areaId, organizer, isPreSelected?, areaTimeZone?) {

    this.floorId = floorID;

    await this.translateMonths()

    return new Promise(async (resolve, reject) => {

      this.isCalendarLoading.next(true)
      const formData = new FormData();
      formData.append('FloorId', floorID);
      formData.append('month', month.toString());
      formData.append('AreaId', areaId);
      if (organizer) formData.append('organizer', organizer.UserId);

      let url: string = `user/booking-restriction`;
      this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
        this.bookingRestrictions = { ...res };
        let currentMoment = this.moment(this.moment().tz(areaTimeZone).format('YYYY-MM-DD'));
        this.advanceBookingDate = currentMoment.toDate();
        if (+res.building.advanceBookingdays && +res.building.advanceBookingdays > 0) {
          this.advanceBookingDate = this.moment(currentMoment).add(+res.building.advanceBookingdays - 1, 'days').toDate();
          this.advanceBookingDateCount = +res.building.advanceBookingdays;
          dates = dates.filter((d) => { return this.moment(d).isAfter(this.moment(this.advanceBookingDate)) || d === this.moment(this.advanceBookingDate).format('YYYY-MM-DD') })
          //this.selectedDates.next(dates)
        }
        if (+res.building.bookingDays && +res.building.bookingDays > 0) {
          this.bookingLimitDate = this.moment().add(+res.building.bookingDays - 1, 'days').toDate();
          this.bookingLimitDateCount = +res.building.bookingDays;
        }
        //res.areaBookedDates = ['2023-03-14']
        if (res.userWeeklyLimit) {
          this.weeklyLimit = res.userWeeklyLimit;
          /*if(dates.length==0){
            let nextValidDate = this.checkIfValidDate(dates[0], res);
            if(nextValidDate){
              
            } 
          }*/
        }

        if (res.weekdaysAllowed) {
          this.disableWeeks = [0, 1, 2, 3, 4, 5, 6];
          res.weekdaysAllowed.forEach((weekday: string) => {
            if (weekday == "Sun")
              this.disableWeeks = this.disableWeeks.filter((w) => { return w != 0 })
            else if (weekday === "Mon")
              this.disableWeeks = this.disableWeeks.filter((w) => { return w != 1 })
            else if (weekday === "Tue")
              this.disableWeeks = this.disableWeeks.filter((w) => { return w != 2 })
            else if (weekday === "Wed")
              this.disableWeeks = this.disableWeeks.filter((w) => { return w != 3 })
            else if (weekday === "Thu")
              this.disableWeeks = this.disableWeeks.filter((w) => { return w != 4 })
            else if (weekday === "Fri")
              this.disableWeeks = this.disableWeeks.filter((w) => { return w != 5 })
            else if (weekday === "Sat")
              this.disableWeeks = this.disableWeeks.filter((w) => { return w != 6 })

          })
          dates = dates.filter((d) => { return !this.disableWeeks.includes(this.moment(d).day()) })
          //this.selectedDates.next(dates)
        } else {
          this.disableWeeks = [];
        }
        this.dates.next(res)
        this.generateAndManageDatesConfig(res, month, dates, organizer, isPreSelected, areaTimeZone);
        this.isLoading.next(false);
        this.isCalendarLoading.next(false)
        resolve(true)
      }, (error) => {
        reject()
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            this.isLoading.next(false);
            break;
        }
      });
    })
  }

  checkIfValidDate(selectedDate, organizer) {
    let resolve = true;
    if (!this.bookingRestrictions.weekdaysAllowed.includes(this.moment(selectedDate).format('ddd'))) {
      resolve = false;
      let newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate, organizer)
    }
    if (this.bookingRestrictions.datesBlocked && this.bookingRestrictions.datesBlocked.length > 0
      && this.bookingRestrictions.datesBlocked.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      let newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate, organizer)
    }
    if (this.bookingRestrictions.floorCapacity && this.bookingRestrictions.floorDates && this.bookingRestrictions.floorDates.length > 0
      && this.bookingRestrictions.floorDates.includes(this.moment(selectedDate).format('YYYY-MM-DD'))) {
      resolve = false;
      let newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
      return this.checkIfValidDate(newDate, organizer)
    }
    if (this.bookingRestrictions.userWeeklyLimit && this.bookingRestrictions.userWeeklyLimit < 7) {
      let startWeek = this.moment(selectedDate).startOf('week');
      let endWeek = this.moment(selectedDate).endOf('week');
      let weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));

      let floorBookedDates = [];
      this.bookingRestrictions.userBookedDates.forEach(date => {
        if (this.allBookings.find(item => item.FloorId == this.floorId && (!item.organizer || item.organizer == organizer.email)
          && this.moment(item.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(item.timeZone).format('YYYY-MM-DD') == date)) {
          floorBookedDates.push(date);
        }
      });

      let bookedCount = 0
      weekRange.forEach((wr) => {
        if (this.bookingRestrictions.userBookedDates.includes(this.moment(wr).format('YYYY-MM-DD'))) {
          bookedCount++
        }
      })
      if (bookedCount >= this.bookingRestrictions.userWeeklyLimit) {
        if (Object.keys(this.bookingRestrictions.areaBookedDates).includes(selectedDate)) {
          resolve = true;
          let newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
          return this.checkIfValidDate(newDate, organizer)
        } else {
          resolve = false;
          let newDate = this.moment(selectedDate).add(1, 'days').format('YYYY-MM-DD');
          //let newDate = this.moment(endWeek).add(1, 'days').format('YYYY-MM-DD');
          return this.checkIfValidDate(newDate, organizer)
        }
      }
    }

    if (resolve) {
      return selectedDate;
    }

  }

  generateAndManageDatesConfig(restrictions, month, selectedDates, organizer, isPreSelected?, areaTimeZone?) {

    let _daysConfig: any[] = [];
    let validRange = {
      start: this.advanceBookingDate,
      end: this.bookingLimitDate
    };

    //#region Disable Dates
    let prevMonth = this.generatePreviousMonthDates(month)
    let nextMonth = this.generateNextMonthDates(month)
    let disableDatesList = prevMonth.concat(nextMonth)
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
      this.areaBookedSlots.next(restrictions.areaBookedDates)
      let areaBookedDates = Object.keys(restrictions.areaBookedDates)
      areaBookedDates = areaBookedDates.filter((d) => { return !this.moment(d).startOf('day').isSame(this.moment(this.preSelectedDate).startOf('day')) })
      let disable = areaBookedDates.filter((d) => { return this.disableWeeks.includes(this.moment(d).day()) })
      let enable = areaBookedDates.filter((d) => { return !this.disableWeeks.includes(this.moment(d).day()) })
      this.addToDaysConfig(_daysConfig, disable, true, 'cal-full-highlight');
      this.addToDaysConfig(_daysConfig, enable, false, 'cal-full-highlight');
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
      let disbaleBookedDates = restrictions.userBookedDates.filter((d) => { return this.disableWeeks.includes(this.moment(d).day()) })
      let enableBookedDates = restrictions.userBookedDates.filter((d) => { return !this.disableWeeks.includes(this.moment(d).day()) })
      this.addToDaysConfig(_daysConfig, disbaleBookedDates, true, 'cal-booked-highlight');
      this.addToDaysConfig(_daysConfig, enableBookedDates, false, 'cal-booked-highlight');
    }
    //#endregion Booked Dates



    //#region Disable Dates based on Weekly Limit Check
    if (restrictions.userWeeklyLimit && restrictions.userWeeklyLimit < 7) {

      //All weeks of month check
      let start = this.moment().month(month - 1).startOf('month');
      let end = this.moment().month(month - 1).endOf('month');
      let _weeks = Array.from(this.Moment.range(start, end).by('week'));
      if (_weeks.length < 5) {
        _weeks.push(_weeks[_weeks.length - 1].clone().add(7, 'days'));
      }

      let floorBookedDates = [];
      restrictions.userBookedDates.forEach(date => {
        if (this.allBookings.find(item => item.FloorId == this.floorId && (!item.organizer || item.organizer == organizer.email)
          && this.moment(item.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(item.timeZone).format('YYYY-MM-DD') == date)) {
          floorBookedDates.push(date);
        }
      });

      /*let otherBookedDates = [];
      date.userBookedDates.forEach(date=>{
      if(this.allBookings.find(item=>item.FloorId!=this.floorId&&this.moment(item.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(item.timeZone).format('YYYY-MM-DD')==date)){
        otherBookedDates.push(date);
      }  
      });
      if(otherBookedDates.find(i=>selectedDates.find(j=>i==j))){
          this.selectedDates.next([]);
      }*/

      _weeks.forEach(w => {
        let startWeek = this.moment(w).startOf('week');
        let endWeek = this.moment(w).endOf('week');
        let weekRange = Array.from(this.Moment.range(startWeek, endWeek).by('day'));

        let totalSumw = this.generateCountForWeeklyLimit(weekRange, floorBookedDates, Object.keys(restrictions.areaBookedDates), selectedDates, restrictions.userWeeklyLimit, isPreSelected);
        if (totalSumw >= restrictions.userWeeklyLimit) {
          let range = []
          weekRange.forEach((wr) => {
            if (!floorBookedDates.includes(wr.format('YYYY-MM-DD')) && !selectedDates.includes(wr.format('YYYY-MM-DD'))) {
              range.push(wr)
            }
          })
          _daysConfig.find
          this.addToDaysConfig(_daysConfig, range, true, 'cal-limit-highlight', 'Limit');
          //_daysConfig = this.disableBookedDates(_daysConfig, otherBookedDates, weekRange, selectedDates)
        }
      })

      //End All weeks of month check

    }
     
    //APD-3803
    if(!this.editAreaId){ //APD-3855
      this.allBookings.forEach(item => {
        if(!item.organizer || item.organizer == organizer.email){
          let startMoment = this._moment.utc(item.startDateTime, 'YYYY-MM-DD HH:mm:ss').tz(item.timeZone);
          let endMoment = this._moment.utc(item.endDateTime, 'YYYY-MM-DD HH:mm:ss').tz(item.timeZone);
          let d = startMoment.format('YYYY-MM-DD'), startTime = startMoment.format('HH:mm'), endTime = endMoment.format('HH:mm');
          console.dir(item)
          console.log(`Date: ${d}, Start Time: ${startTime}, End Time: ${endTime}, Start: ${this.startTime}, End: ${this.endTime}`);
          if((this.wkstnTypes.includes(this.areaTypeName) && this.wkstnTypes.includes(item.areaTypeName)) || this.areaTypeName == item.areaTypeName){
            const startComparison = this._moment(startTime, 'HH:mm').isSameOrAfter(this._moment(this.startTime, 'HH:mm')) && this._moment(startTime, 'HH:mm').isBefore(this._moment(this.endTime, 'HH:mm'))
                                    || this._moment(this.startTime, 'HH:mm').isSameOrAfter(this._moment(startTime, 'HH:mm')) && this._moment(this.startTime, 'HH:mm').isBefore(this._moment(endTime, 'HH:mm'));
            const endComparison = this._moment(endTime, 'HH:mm').isAfter(this._moment(this.startTime, 'HH:mm')) && this._moment(endTime, 'HH:mm').isBefore(this._moment(this.endTime, 'HH:mm'))
                                    || this._moment(this.endTime, 'HH:mm').isAfter(this._moment(startTime, 'HH:mm')) && this._moment(this.endTime, 'HH:mm').isBefore(this._moment(endTime, 'HH:mm')) ;
            if(startComparison || endComparison) {
              this.addToDaysConfig(_daysConfig, [this._moment(d)] , true, 'cal-full-highlight');
            }
          }
        }
      });
    }

    //#region Disable Dates based on Booking Limit and Advance Booking Days
    _daysConfig.forEach((dc, i) => {
      if (dc.cssClass === "cal-booked-highlight" || dc.cssClass === "cal-full-highlight") {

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
    this.cal_options = {
      daysConfig: _daysConfig,
      validRange: validRange,
      hiddenDays: this.disableWeeks
    };
  }

  async translateMonths() {
    for (let i = 0; i < 12; i++) {
      await this.translate.get(this.monthPickerFormat[i]).toPromise().then((res: string) => {
        this.monthPickerFormat[i] = res;
      });
    }
  }

  generatePreviousMonthDates(month) {
    let firstDayofStartWeek = this.moment(this.moment().month(month - 1).startOf('month')).startOf('week');
    let lastDayofStartWeek = this.moment(this.moment().month(month - 1).startOf('month')).endOf('week');
    let firstWeekRange = Array.from(this.Moment.range(firstDayofStartWeek, lastDayofStartWeek).by('day'));
    return firstWeekRange.filter((d) => { return this.moment(d).get('month') === month - 2 })
  }
  generateNextMonthDates(month) {
    let firstDayofEndWeek = this.moment(this.moment().month(month - 1).endOf('month')).startOf('week');
    let lastDayofEndWeek = this.moment(this.moment().month(month - 1).endOf('month')).endOf('week');
    let lastWeekRange = Array.from(this.Moment.range(firstDayofEndWeek, lastDayofEndWeek).by('day'));
    return lastWeekRange.filter((d) => { return this.moment(d).get('month') === month })
  }


  // Add configured dates to days config
  addToDaysConfig(daysConfig, dates, disable: boolean, cssClass: string, subTitle?: string) {
    dates.forEach(d => {
      let prevConfig = daysConfig.find(item => item.date.format('YYYY-MM-DD') == this.moment(d, 'YYYY-MM-DD').format('YYYY-MM-DD'));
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

  // Convert days config to FullCalendar events format
  convertDaysConfigToEvents(daysConfig: any[]): any[] {
    const events = [];
    
    daysConfig.forEach(config => {
      if (config.disable) {
        // Create disabled event
        events.push({
          start: config.date.format('YYYY-MM-DD'),
          end: config.date.format('YYYY-MM-DD'),
          display: 'background',
          backgroundColor: this.getBackgroundColorForCssClass(config.cssClass),
          className: config.cssClass,
          selectable: false,
          editable: false
        });
      } else if (config.cssClass) {
        // Create regular event
        events.push({
          start: config.date.format('YYYY-MM-DD'),
          end: config.date.format('YYYY-MM-DD'),
          title: config.subTitle || '',
          backgroundColor: this.getBackgroundColorForCssClass(config.cssClass),
          borderColor: this.getBackgroundColorForCssClass(config.cssClass),
          className: config.cssClass,
          selectable: true,
          editable: false
        });
      }
    });
    
    return events;
  }

  // Get background color based on CSS class
  getBackgroundColorForCssClass(cssClass: string): string {
    switch (cssClass) {
      case 'cal-booked-highlight':
        return '#4CAF50'; // Green for booked
      case 'cal-full-highlight':
        return '#F44336'; // Red for full/no availability
      case 'cal-limit-highlight':
        return '#FF9800'; // Orange for limit reached
      default:
        return '#9E9E9E'; // Gray for blocked
    }
  }
  // Add configured dates to days config

  disableBookedDates(daysConfig, bookedDates, weekRange, selectedDates) {
    weekRange.forEach(wr => {
      if (bookedDates && bookedDates.includes(this.moment(wr).format('YYYY-MM-DD')) && !selectedDates.includes(wr.format('YYYY-MM-DD'))) {
        let index = daysConfig.findIndex((d) => {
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
        let index = selectedDates.findIndex((sd) => { return weekRange.find((wr) => { return wr.format('YYYY-MM-DD') === sd && !userBookedDates.includes(sd) }) })
        if (index !== -1) {
          selectedDates.splice(index, 1);
        }
      }
    }
    return bookingCount + selectedCount;
  }

  public async getAreaDetails(areaId: string, editArea?, organizer?, source?) {
    this.editAreaId = editArea;
    this.isLoading.next(true);
    return new Promise(async (resolve, _reject) => {
      let url: string = `assets/get-area?areaId=${areaId}`;
      if (source != 'favorite') {
        url += `&date=${this.moment(this.preSelectedDate).format('YYYY-MM-DD')}`;
      }
      if (organizer) {
        url += `&organizer=` + organizer.UserId;
      }
      this.api.get(url).pipe(take(1)).subscribe((res) => {
        if (!res.data.o365_name) {
          this.isLoading.next(false);
          this.toast.presentToast(res.message, 2000);
        }
        if (!editArea) {
          this.areaDetails.next(res.data);
          resolve(res.data);
        } else {
          this.editAreaDetails.next(res.data);
          resolve(res.data);
        }
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            this.isLoading.next(false);
            break;
        }
      });
    })
  }

  reserveSlot(areaId: any, dates: any[], startTime: string, endTime: string, modal, organizer) {
    this.isLoading.next(true);
    const recentBookings: RecentBooking[] = [];
    const formData = new FormData;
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
    })
    if (organizer) {
      formData.append('organizer', organizer.email);
    }

    const url: string = 'booking/create-event';
    this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.isLoading.next(false)))
      .subscribe((res) => {
        if (res.statusCode == 200) {
          recentBookings$.next(recentBookings);
          this.toast.presentToast('Success.successfull-booking', 2000, 'success');
          modal.dismiss();
        } else {
          this.toast.presentToast('Errors.try-again', 2000, 'info');
        }
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            break;
          case 404:
            this.toast.presentToast(error.error?.message, 2000);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            break;
        }
      });
  }

  async deleteBooking(areaId, UID, area_Id, selectedDates, startTime, endTime, modal, organizer) {
    const formData = new FormData;
    formData.append('areaId', areaId);
    formData.append('UID', UID);
    let url = `booking/delete-event`
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        this.reserveSlot(area_Id, selectedDates, startTime, endTime, modal, organizer)
      } else {
      }
    }, (error) => {
      switch (error.error?.statusCode) {
        case 400:
          this.toast.presentToast(error.error?.message, 2000);
          this.isLoading.next(false);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
          this.isLoading.next(false);
          break;
      }
    });
  }
  async deleteGeneralAdmission(Id, area_Id, selectedDates, startTime, endTime, modal, organizer) {
    const formData = new FormData;
    formData.append('Id', Id);
    let url = `booking/delete-general-admission`
    this.api.post(url, formData).pipe(take(1)).subscribe((res) => {
      if (res.statusCode == 200) {
        this.reserveSlot(area_Id, selectedDates, startTime, endTime, modal, organizer)
      } else {
      }
    }, (error) => {
      switch (error.error?.statusCode) {
        case 400:
          this.toast.presentToast(error.error?.message, 2000);
          this.isLoading.next(false);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
          this.isLoading.next(false);
          break;
      }
    });
  }

  //#region Observable Getters
  public get dates$(): Observable<[]> {
    return this.dates.asObservable();
  }
  public get selectedDates$(): Observable<any> {
    return this.selectedDates.asObservable();
  }
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }
  public get isCalendarLoading$(): Observable<boolean> {
    return this.isCalendarLoading.asObservable();
  }
  public get areaDetails$(): Observable<AreaDetails> {
    return this.areaDetails.asObservable();
  }
  public get editAreaDetails$(): Observable<AreaDetails> {
    return this.editAreaDetails.asObservable();
  }
  public get bookings$(): Observable<any> {
    return this.bookings.asObservable();
  }
  public get areaBookedSlots$(): Observable<{}> {
    return this.areaBookedSlots.asObservable();
  }
  //#endregion Observable Getters

}