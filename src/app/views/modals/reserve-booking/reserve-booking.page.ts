import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, DoCheck, Input, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material/core';
import { MatCalendar, MatCalendarCellClassFunction, MatDatepickerIntl, MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule, ModalController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { first, skipWhile, Subject } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { Organizer } from '../../../commons/organizer';
import { AlertService } from '../../../services/alerts/alerts.service';
import { DeviceService } from '../../../services/device/device.service';
import { LocalizedDateAdapter } from '../../../services/i18n/localized-date-adapter';
import { CustomMatDatepickerIntl, DATE_FORMATS } from '../../../services/i18n/mat-datepicker-intl.service';
import { ReserveBookingBll } from './reserve-booking.bll';

interface Times {
  timeValue: string;
  mappedTime: string;
  disabled: boolean;
}

@Component({
  standalone: true,
  selector: 'app-reserve-booking',
  templateUrl: './reserve-booking.page.html',
  styleUrls: ['./reserve-booking.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatDatepickerModule,
    MatSelectModule,
    TranslateModule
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
    ReserveBookingBll
  ]
})
export class ReserveBookingPage extends BasePage implements OnInit, AfterViewInit, DoCheck {

  @ViewChild(MatCalendar) calendar!: MatCalendar<Date>;

  @Input() selectedDate: any;

  @Input() startTime: string;

  @Input() endTime: string;

  @Input() areaId: string;

  @Input() floorId: string;

  @Input() bookingUID: string;

  @Input() generalAdmissionId: string;

  @Input() editAreaId: string;

  @Input() organizer: Organizer;

  @Input() guest?: Organizer;

  @Input() source: string;

  private eventSubject = new Subject<any>();

  // time values for start time and end time
  timeValuesStart: Times[] = [
    { timeValue: '12:00 AM', mappedTime: '00:00:00', disabled: false },
    { timeValue: '12:30 AM', mappedTime: '00:30:00', disabled: false },
    { timeValue: '01:00 AM', mappedTime: '01:00:00', disabled: false },
    { timeValue: '01:30 AM', mappedTime: '01:30:00', disabled: false },
    { timeValue: '02:00 AM', mappedTime: '02:00:00', disabled: false },
    { timeValue: '02:30 AM', mappedTime: '02:30:00', disabled: false },
    { timeValue: '03:00 AM', mappedTime: '03:00:00', disabled: false },
    { timeValue: '03:30 AM', mappedTime: '03:30:00', disabled: false },
    { timeValue: '04:00 AM', mappedTime: '04:00:00', disabled: false },
    { timeValue: '04:30 AM', mappedTime: '04:30:00', disabled: false },
    { timeValue: '05:00 AM', mappedTime: '05:00:00', disabled: false },
    { timeValue: '05:30 AM', mappedTime: '05:30:00', disabled: false },
    { timeValue: '06:00 AM', mappedTime: '06:00:00', disabled: false },
    { timeValue: '06:30 AM', mappedTime: '06:30:00', disabled: false },
    { timeValue: '07:00 AM', mappedTime: '07:00:00', disabled: false },
    { timeValue: '07:30 AM', mappedTime: '07:30:00', disabled: false },
    { timeValue: '08:00 AM', mappedTime: '08:00:00', disabled: false },
    { timeValue: '08:30 AM', mappedTime: '08:30:00', disabled: false },
    { timeValue: '09:00 AM', mappedTime: '09:00:00', disabled: false },
    { timeValue: '09:30 AM', mappedTime: '09:30:00', disabled: false },
    { timeValue: '10:00 AM', mappedTime: '10:00:00', disabled: false },
    { timeValue: '10:30 AM', mappedTime: '10:30:00', disabled: false },
    { timeValue: '11:00 AM', mappedTime: '11:00:00', disabled: false },
    { timeValue: '11:30 AM', mappedTime: '11:30:00', disabled: false },
    { timeValue: '12:00 PM', mappedTime: '12:00:00', disabled: false },
    { timeValue: '12:30 PM', mappedTime: '12:30:00', disabled: false },
    { timeValue: '01:00 PM', mappedTime: '13:00:00', disabled: false },
    { timeValue: '01:30 PM', mappedTime: '13:30:00', disabled: false },
    { timeValue: '02:00 PM', mappedTime: '14:00:00', disabled: false },
    { timeValue: '02:30 PM', mappedTime: '14:30:00', disabled: false },
    { timeValue: '03:00 PM', mappedTime: '15:00:00', disabled: false },
    { timeValue: '03:30 PM', mappedTime: '15:30:00', disabled: false },
    { timeValue: '04:00 PM', mappedTime: '16:00:00', disabled: false },
    { timeValue: '04:30 PM', mappedTime: '16:30:00', disabled: false },
    { timeValue: '05:00 PM', mappedTime: '17:00:00', disabled: false },
    { timeValue: '05:30 PM', mappedTime: '17:30:00', disabled: false },
    { timeValue: '06:00 PM', mappedTime: '18:00:00', disabled: false },
    { timeValue: '06:30 PM', mappedTime: '18:30:00', disabled: false },
    { timeValue: '07:00 PM', mappedTime: '19:00:00', disabled: false },
    { timeValue: '07:30 PM', mappedTime: '19:30:00', disabled: false },
    { timeValue: '08:00 PM', mappedTime: '20:00:00', disabled: false },
    { timeValue: '08:30 PM', mappedTime: '20:30:00', disabled: false },
    { timeValue: '09:00 PM', mappedTime: '21:00:00', disabled: false },
    { timeValue: '09:30 PM', mappedTime: '21:30:00', disabled: false },
    { timeValue: '10:00 PM', mappedTime: '22:00:00', disabled: false },
    { timeValue: '10:30 PM', mappedTime: '22:30:00', disabled: false },
    { timeValue: '11:00 PM', mappedTime: '23:00:00', disabled: false },
    { timeValue: '11:30 PM', mappedTime: '23:30:00', disabled: false }
  ];

  timeValuesEnd: Times[] = [
    { timeValue: '12:00 AM', mappedTime: '00:00:00', disabled: false },
    { timeValue: '12:30 AM', mappedTime: '00:30:00', disabled: false },
    { timeValue: '01:00 AM', mappedTime: '01:00:00', disabled: false },
    { timeValue: '01:30 AM', mappedTime: '01:30:00', disabled: false },
    { timeValue: '02:00 AM', mappedTime: '02:00:00', disabled: false },
    { timeValue: '02:30 AM', mappedTime: '02:30:00', disabled: false },
    { timeValue: '03:00 AM', mappedTime: '03:00:00', disabled: false },
    { timeValue: '03:30 AM', mappedTime: '03:30:00', disabled: false },
    { timeValue: '04:00 AM', mappedTime: '04:00:00', disabled: false },
    { timeValue: '04:30 AM', mappedTime: '04:30:00', disabled: false },
    { timeValue: '05:00 AM', mappedTime: '05:00:00', disabled: false },
    { timeValue: '05:30 AM', mappedTime: '05:30:00', disabled: false },
    { timeValue: '06:00 AM', mappedTime: '06:00:00', disabled: false },
    { timeValue: '06:30 AM', mappedTime: '06:30:00', disabled: false },
    { timeValue: '07:00 AM', mappedTime: '07:00:00', disabled: false },
    { timeValue: '07:30 AM', mappedTime: '07:30:00', disabled: false },
    { timeValue: '08:00 AM', mappedTime: '08:00:00', disabled: false },
    { timeValue: '08:30 AM', mappedTime: '08:30:00', disabled: false },
    { timeValue: '09:00 AM', mappedTime: '09:00:00', disabled: false },
    { timeValue: '09:30 AM', mappedTime: '09:30:00', disabled: false },
    { timeValue: '10:00 AM', mappedTime: '10:00:00', disabled: false },
    { timeValue: '10:30 AM', mappedTime: '10:30:00', disabled: false },
    { timeValue: '11:00 AM', mappedTime: '11:00:00', disabled: false },
    { timeValue: '11:30 AM', mappedTime: '11:30:00', disabled: false },
    { timeValue: '12:00 PM', mappedTime: '12:00:00', disabled: false },
    { timeValue: '12:30 PM', mappedTime: '12:30:00', disabled: false },
    { timeValue: '01:00 PM', mappedTime: '13:00:00', disabled: false },
    { timeValue: '01:30 PM', mappedTime: '13:30:00', disabled: false },
    { timeValue: '02:00 PM', mappedTime: '14:00:00', disabled: false },
    { timeValue: '02:30 PM', mappedTime: '14:30:00', disabled: false },
    { timeValue: '03:00 PM', mappedTime: '15:00:00', disabled: false },
    { timeValue: '03:30 PM', mappedTime: '15:30:00', disabled: false },
    { timeValue: '04:00 PM', mappedTime: '16:00:00', disabled: false },
    { timeValue: '04:30 PM', mappedTime: '16:30:00', disabled: false },
    { timeValue: '05:00 PM', mappedTime: '17:00:00', disabled: false },
    { timeValue: '05:30 PM', mappedTime: '17:30:00', disabled: false },
    { timeValue: '06:00 PM', mappedTime: '18:00:00', disabled: false },
    { timeValue: '06:30 PM', mappedTime: '18:30:00', disabled: false },
    { timeValue: '07:00 PM', mappedTime: '19:00:00', disabled: false },
    { timeValue: '07:30 PM', mappedTime: '19:30:00', disabled: false },
    { timeValue: '08:00 PM', mappedTime: '20:00:00', disabled: false },
    { timeValue: '08:30 PM', mappedTime: '20:30:00', disabled: false },
    { timeValue: '09:00 PM', mappedTime: '21:00:00', disabled: false },
    { timeValue: '09:30 PM', mappedTime: '21:30:00', disabled: false },
    { timeValue: '10:00 PM', mappedTime: '22:00:00', disabled: false },
    { timeValue: '10:30 PM', mappedTime: '22:30:00', disabled: false },
    { timeValue: '11:00 PM', mappedTime: '23:00:00', disabled: false },
    { timeValue: '11:30 PM', mappedTime: '23:30:00', disabled: false }
  ];

  isLoading: boolean = true;

  isCalendarLoading: boolean;

  isRestrictionsLoading: boolean;

  disableBooking: boolean;

  isMobileDevice: boolean;

  timeError: boolean;

  timeSlotError: boolean;

  private restrictedStart: string[] = [];

  private restrictedEnd: string[] = [];

  private selectedMonth: number;

  private selection: any[];

  private myBookings: any[];

  private areaSlots: any[];

  areaDetails: any;

  editAreaDetails: any;

  private previousMonth: number = 0;

  private bookingStartTime: string = '08:00 AM';

  private bookingEndTime: string = '05:00 PM';

  tooltip_Time: number = 0; // unused

  tooltip_Date: number = 0; // unused

  get hasSelection(): boolean {
    return this.selection?.length > 0;
  }

  get areaTypeId(): string {
    return this.areaDetails?.areaTypeId;
  }

  get areaTimeZone(): string {
    return this.areaDetails?.timezone;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.isCalendarLoading;
  }

  constructor(
    private alert: AlertService,
    private device: DeviceService,
    public bll: ReserveBookingBll,
    private modalController: ModalController
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  async ngOnInit(): Promise<void> {

    this.addSubscription(this.bll.isLoading$.subscribe(x => {
      this.isLoading = x;
    }), 'loadingSub');

    this.addSubscription(this.bll.isCalendarLoading$.subscribe(x => {
      this.isCalendarLoading = x;
    }), 'calendarLoadingSub');

    this.addSubscription(this.eventSubject.pipe().subscribe((date: any) => {
      const start: string[] = [];
      const end: string[] = [];
      this.resetTimeSlots();
      this.addSubscription(this.bll.dates$.pipe(first()).subscribe(() => {
        this.bll.generateAndManageDatesConfig(this.selectedMonth, date);
      }), 'datesSub');
      date.forEach((d: any) => this.getTimeRestrictions(d, start, end));
    }), 'eventSub');

    this.selection = this.selectedDate ? [this.moment(this.selectedDate).format('YYYY-MM-DD')] : [this.moment().format('YYYY-MM-DD')];
    this.bll.preSelectedDate = this.selection[0];
    if (this.source != 'map' && !this.selection) {
      this.selection = [];
    }

    if (this.startTime) {
      this.startTime = this.moment(this.startTime).format('hh:mm A');
      this.endTime = this.moment(this.endTime).format('hh:mm A');
      this.bll.startTime = this.moment(this.startTime, 'hh:mm A').format('HH:mm');
      this.bll.endTime = this.moment(this.endTime, 'hh:mm A').format('HH:mm');
    }

    const month = this.moment(this.selection[0]).month() + 1;
    this.selectedMonth = month;
    this.bll.calDates = [];

    if (!this.organizer) {
      const user = await this.bll.storage.getUser();
      if (user) {
        this.organizer = {
          username: user.username,
          UserId: user.UserId,
          email: user.email
        };
      }
    }

    this.bll.organizer = this.organizer;
    this.bll.guest = this.guest;

    this.getAreaDetails();
  }

  ngAfterViewInit(): void {
    const date = this.selection?.length ? this.selection[0] : undefined;
    this.calendar.activeDate = this.moment(date).toDate();
  }

  ngDoCheck(): void {
    if (this.calendar) {
      const currentMonth = this.calendar.activeDate.getMonth() + 1;
      if (!this.previousMonth || currentMonth != this.previousMonth) {
        this.previousMonth = currentMonth;
        const event: any = {};
        event.newMonth = { months: currentMonth };
        this.onMonthChanged(event);
      }
    }
  }

  private async onMonthChanged(event: any): Promise<void> {
    const month = event.newMonth.months;
    this.selectedMonth = month;
    if (this.areaTimeZone) {
      await this.bll.getMyBookings(month).then(async () => {
        await this.bll.getDatesAvailability(this.floorId, month, this.selection, this.areaId);
        this.updateCalendar();
      });
    }
    this.calendar.currentView = 'month';
  }

  reserveSlot(): void {
    this.setTimeSlotError();
    if (!this.timeSlotError) {
      if (this.bookingUID) {
        this.bll.deleteBooking(this.editAreaId, this.bookingUID, this.areaId, this.selection, this.startTime, this.endTime, this.modalController);
      }
      if (this.generalAdmissionId) {
        this.bll.deleteGeneralAdmission(this.generalAdmissionId, this.areaId, this.selection, this.startTime, this.endTime, this.modalController);
      }
      if (!this.editAreaId) {
        this.bll.reserveSlot(this.areaId, this.selection, this.startTime, this.endTime, this.modalController);
      }
    }
  }

  private updateCalendar(): void {
    this.calendar.updateTodaysDate();
  }

  private getAreaDetails(): void {
    this.bll.getAreaDetails(this.areaId, false, this.source).then((areaDetails: any) => {
      this.areaDetails = areaDetails;
      this.floorId = areaDetails.FloorId;
      this.bll.areaTypeName = areaDetails.areaTypeName;
      this.bll.areaTimeZone = areaDetails.timezone;

      if (!areaDetails.o365_name) {
        this.disableBooking = true;
        this.selection = [];
        this.startTime = null;
        this.endTime = null;
      } else {
        this.addSubscription(this.bll.bookings$.pipe(skipWhile(value => value == null)).subscribe((res: any[]) => {
          this.myBookings = res;
        }), 'myBookingsSub');

        this.addSubscription(this.bll.areaBookedSlots$.pipe(skipWhile(value => !value)).subscribe((slots: any[]) => {
          this.areaSlots = slots;
        }), 'areaSlotsSub');

        this.bll.getMyBookings(this.selectedMonth).then(() => {
          const start: string[] = [];
          const end: string[] = [];
          if (this.editAreaId) {
            this.bll.getAreaDetails(this.editAreaId, true, this.source).then((data: any) => {
              this.editAreaDetails = data;
              this.bll.getDatesAvailability(this.floorId, this.selectedMonth, this.selection, this.areaId, true).then(() => {
                this.unselectDisabledDates();
                if (this.selection?.length > 0) {
                  this.bll.getCalendar(this.selection[0], this.areaId, this.areaTypeId).then(() => {
                    this.resetTimeSlots();
                    this.resetStartEndTime();
                    this.selection.forEach((d: any) => this.getTimeRestrictions(d, start, end));
                  }).catch((_) => {
                    this.selection.shift(); // Remove the first element from sDates
                    this.selection = [...this.selection];
                    this.bll.calendarError = false;
                  });
                }
                this.updateCalendar();
              });
            })
          } else {
            this.bll.getDatesAvailability(this.floorId, this.selectedMonth, this.selection, this.areaId, true).then(() => {
              this.bookingStartTime = areaDetails.bookingStartTime;
              this.bookingEndTime = areaDetails.bookingEndTime;
              if (!this.startTime) {
                this.startTime = this.bookingStartTime;
                this.endTime = this.bookingEndTime;
              }
              this.unselectDisabledDates();
              if (this.selection?.length > 0 && this.selection[0] != null) {
                if (this.source == 'favorite') {
                  const sDate = this.bll.checkIfValidDate(this.selection[0]);
                  if (sDate) {
                    this.selection = [sDate];
                  }
                }
                this.bll.getCalendar(this.selection[0], this.areaId, this.areaTypeId).then(() => {
                  this.resetTimeSlots();
                  this.resetStartEndTime();
                  this.selection.forEach((d) => this.getTimeRestrictions(d, start, end));
                }).catch((_) => {
                  this.selection.shift(); // Remove the first element from sDates
                  this.selection = [...this.selection];
                  this.bll.calendarError = false;
                });
              } else {
                this.selection = [];
              }
              this.updateCalendar();
            });
          }
        });
      }
    });
  }

  private getTimeRestrictions(date: string, startRT: any[], endRT: any[]): void {
    if (date) {
      this.isRestrictionsLoading = true;
    }
    if (this.areaSlots) {
      Object.entries(this.areaSlots).forEach((datesBooked: any) => {
        if (datesBooked[0] == this.moment(date).format('YYYY-MM-DD')) {
          datesBooked[1].forEach((timeSlot: any) => {
            // Convert the times to the area's timezone(APD-3838)
            const startTime = this._moment.tz(datesBooked[0] + 'T' + timeSlot.startTime, this.areaTimeZone).format('YYYY-MM-DDTHH:mm:ss')
            const endTime = this._moment.tz(datesBooked[0] + 'T' + timeSlot.endTime, this.areaTimeZone).format('YYYY-MM-DDTHH:mm:ss')
            if (!timeSlot.UID || this.bookingUID != timeSlot.UID) {
              startRT.push(startTime);
              endRT.push(endTime);
            }
          });
        }
      });
    }

    if (this.myBookings?.length) {
      this.myBookings.forEach((booking: any) => {
        const startTime = this._moment.utc(booking.startDateTime).tz(this.areaTimeZone).format('YYYY-MM-DDTHH:mm:ss');
        const endTime = this._moment.utc(booking.endDateTime).tz(this.areaTimeZone).format('YYYY-MM-DDTHH:mm:ss');

        if (!booking.UID || this.bookingUID != booking.UID) {

          const check0: boolean = !booking.organizer || (booking.organizer == this.organizer?.email);
          const check1: boolean = this.bll.wkstnTypes.includes((this.bll.areaTypeName || '').toLowerCase());
          const check2: boolean = this.bll.wkstnTypes.includes((booking.areaTypeName || '').toLowerCase());

          // If selected area type is wotkstation and  booked area type is not workstation 
          // or if selected area type is not wotkstation and  booked area type is workstation
          if (check0 && ((check1 && !check2) || (!check1 && check2))) {
            return;
          }

          //We do not need to disable start and end time of already booked timeslots in case of edit flow
          if (booking.areaId == this.editAreaId) {
            return;
          }

          const startDate = this.moment(startTime).format('YYYY-MM-DD');
          const endDate = this.moment(endTime).format('YYYY-MM-DD');

          //if start time and end time is on same date
          if (startDate == date && endDate == date) {
            startRT.push(startTime);
            endRT.push(endTime);
          }  //if start time is on selected date and end time is not
          else if (startDate == date && endDate != date) {
            startRT.push(startTime);
            endRT.push(this.moment().set('hour', 23).set('minute', 30).format('YYYY-MM-DDTHH:mm:ss'));
          } //if start time is not on selected date and end time is
          else if (startDate != date && endDate == date) {
            startRT.push(this.moment().set('hour', 0).set('minute', 0).format('YYYY-MM-DDTHH:mm:ss'));
            endRT.push(endTime);
          }
        }
      });
    }

    if (startRT.length > 0 && endRT.length > 0) {
      this.restrictedStart = startRT;
      this.restrictedEnd = endRT;
      this.restrictedStart = this.restrictedStart.filter((item, index, self) => self.indexOf(item) == index);
      this.restrictedEnd = this.restrictedEnd.filter((item, index, self) => self.indexOf(item) == index);
      //setting disable code
      if (this.selection.length > 0) {
        this.timeValuesStart.forEach((time) => {
          for (let k = 0; k < startRT.length; k++) {
            const date = this.moment(endRT[k]).format('YYYY-MM-DD') + 'T';
            if ((this.moment(date + time.mappedTime).isSameOrAfter(this.moment(startRT[k])) && this.moment(date + time.mappedTime).isBefore(this.moment(endRT[k])))) {
              if (!time.disabled) {
                time.disabled = true;
              }
            }
          }
        });

        this.timeValuesEnd.forEach((time) => {
          for (let k = 0; k < startRT.length; k++) {
            const date = this.moment(endRT[k]).format('YYYY-MM-DD') + 'T';
            if ((this.moment(date + time.mappedTime).isAfter(this.moment(startRT[k])) && this.moment(date + time.mappedTime).isSameOrBefore(this.moment(endRT[k])))) {
              time.disabled = true;
            }
          }
        });
      }
    }
    this.resetStartEndTime();
    this.isRestrictionsLoading = false;
  }

  private resetTimeSlots(): void {
    this.timeValuesStart.forEach((timeSlot) => timeSlot.disabled = !this.canBookInTime(timeSlot));
    this.timeValuesEnd.forEach((timeSlot) => timeSlot.disabled = !this.canBookInTime(timeSlot));
  }

  private resetStartEndTime(): void {
    if (!this.startTime || !this.endTime) {
      // Do nothing
    } else if (
      !this.timeValuesStart.find(i => i.timeValue == this.startTime).disabled &&
      !this.timeValuesEnd.find(i => i.timeValue == this.endTime).disabled &&
      !this.hasBookedTimeBetween(this.startTime, this.endTime)
    ) {
      // Do nothing
    } else {
      this.startTime = null;
      this.endTime = null;
      this.alert.simpleAlert(
        '',
        '',
        'The selected time slot is no longer available. Please choose a different time.',
        'OK',
        () => {
          this.modalController.dismiss();
        }
      );
    }
    this.setTimeSlotError();
  }

  timeChange(): void {
    const st = this.startTime ? this.moment(this.startTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss') : null;
    const et = this.endTime ? this.moment(this.endTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss') : null;
    this.timeError = this.moment(st).isAfter(et) || this.moment(st).isSame(et);
    if (this.restrictedStart.length > 1) {
      this.restrictedStart = this.sortContainer();
    }
    this.setTimeSlotError();
  }

  private sortContainer(): string[] {
    const sortedData = this.restrictedStart;
    let i = 0;
    while (i < sortedData.length) {
      if (i != sortedData.length - 1)
        if (new Date(sortedData[i]).getHours() > new Date(sortedData[i + 1]).getHours()) {
          const temp = sortedData[i];
          sortedData[i] = sortedData[i + 1];
          sortedData[i + 1] = temp;
        }
      i += 1;
    }
    return sortedData;
  }

  private setTimeSlotError(): void {
    // if any time slot in between selected start time and end time is disabled, error is true
    this.timeSlotError = this.hasBookedTimeBetween();
  }

  private hasBookedTimeBetween(startTime = this.startTime, endTime = this.endTime): boolean {
    let hasBooked = false
    if (startTime && endTime) {
      const st = this.timeValuesStart.findIndex((time) => { return time.timeValue == startTime })
      const et = this.timeValuesEnd.findIndex((time) => { return time.timeValue == endTime })
      if (st != -1 && et != -1 && st < et) {
        for (let i = st + 1; i < et; i++) {
          if (this.timeValuesStart[i].disabled || this.timeValuesEnd[i].disabled) {
            hasBooked = true
          }
        }
      }
    }
    return hasBooked;
  }

  private canBookInTime(time: any): boolean {
    const date = this.selection.length > 0 ? this.selection[0] : undefined;
    if (this.moment(date).format('YYYY-MM-DD') == this.moment().format('YYYY-MM-DD')) {
      return true;
    }
    if (date && time && this.areaTimeZone) {
      const tzTime = this._moment.tz(date + ' ' + time.timeValue, 'YYYY-MM-DD hh:mm A', this.areaTimeZone);
      return tzTime.isAfter(this._moment.tz(new Date(), this.areaTimeZone));
    }
    return false;
  }

  private unselectDisabledDates(): void {
    const opt = this.bll.calendarOptions?.daysConfig;
    if (opt) {
      this.selection = this.selection.filter(date => {
        const d = this.moment(date).format('YYYY-MM-DD');
        const dateConfig = opt.find((config: any) => this.moment(config.date).format('YYYY-MM-DD') == d);
        return !dateConfig?.disable;
      });
    }
  }

  onDateSelected(date: Date): void {
    const dateString = this.moment(date).format('YYYY-MM-DD')
    const index = this.selection.findIndex((d: any) => d == dateString);
    if (index > -1) {
      this.selection.splice(index, 1);
    } else {
      this.selection.push(dateString);
    }

    this.selection = this.selection.sort((a: any, b: any) => {
      return this.moment(a).diff(this.moment(b));
    });

    this.eventSubject.next(this.selection);
    const start: string[] = [];
    const end: string[] = [];
    this.resetTimeSlots();
    this.selection.forEach((d: any) => {
      if (!this.bll.calDates.includes(d)) {
        this.bll.getCalendar(d, this.areaId, this.areaTypeId).then(() => {
          this.resetTimeSlots();
          this.resetStartEndTime();
          this.getTimeRestrictions(d, start, end);
        }).catch((_) => {
          const dates = this.selection.filter(date => date != d);
          this.selection = [...dates];
          this.bll.calendarError = false;
        });
      }
      this.getTimeRestrictions(d, start, end);
    });

    // Force MatCalendar to re-render so that dateClass is re-evaluated
    this.updateCalendar();
  }

  onViewChanged(view: 'month' | 'year' | 'multi-year') {
    if (view != 'month') {
      // force it back to year view
      this.calendar.currentView = 'year';
    }
  }

  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    if (view == 'month') {
      const dateString = this.moment(cellDate).format('YYYY-MM-DD');
      if (this.selection && this.selection.some(x => x == dateString)) {
        return 'cal-selected';
      }
      return this.bll.dateClass(cellDate, view);
    }
    return '';
  };

  filterDates = (date: Date | null): boolean => {
    if (this.isOperationRunning) {
      return false;
    }
    return this.bll.filterDates(date);
  }

  closeModal(): void {
    this.addSubscription(this.bll.isLoading$.subscribe((res: boolean) => {
      if (res == false) {
        this.modalController.dismiss(true);
      }
    }), 'closeModalSub');
  }

}
