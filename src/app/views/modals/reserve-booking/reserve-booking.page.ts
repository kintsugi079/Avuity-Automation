import { Component, DoCheck, Input, OnInit, ViewChild } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { first, skipWhile, Subscription, Observable, Subject } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { DeviceService } from '../../../services/device/device.service';
import { ReserveBookingBll } from './reserve-booking.bll';
import { AreaDetails } from './reserve-booking.model';
import { MatCalendar, MatCalendarCellClassFunction } from '@angular/material/datepicker';

interface Times {
  timeValue: string;
  mappedTime: string;
  disabled: boolean;
}

@Component({
  standalone: false,
  selector: 'app-reserve-booking',
  templateUrl: './reserve-booking.page.html',
  styleUrls: ['./reserve-booking.page.scss'],
  providers: [ReserveBookingBll]
})
export class ReserveBookingPage extends BasePage implements OnInit, DoCheck{

  @ViewChild(MatCalendar) calendar!: MatCalendar<Date>;
  
  @Input() selectedDate: any[];
  @Input() startTime: string;
  @Input() endTime: string;
  @Input() areaId: string; 
  @Input() areaName :string;
  @Input() floorId: string;
  @Input() floorName: string;
  @Input() buildingName: string;
  @Input() locationName: string;
  @Input() bookingUID: string;
  @Input() generalAdmissionId: string;
  @Input() editAreaId: string;
  @Input() organizer: any;
  @Input() areas: any[] = [];
  @Input() source: string; 
  private eventSubject = new Subject<any>();
  selectedDates: Date[] = [];


  //time values for start time and end time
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
  ]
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

  isLoading$: Observable<boolean>;
  disableBooking:boolean = false
  dates$: Observable<[]>;
  selectedDates$: Observable<any>;
  isCalendarLoading$: Observable<boolean>;
  areaDetails$: Observable<AreaDetails>;
  editAreaDetails$: Observable<AreaDetails>;
  bookings$: Observable<string>;
  areaBookedSlots$: Observable<{}>;
  private bookingsSubscription: Subscription;
  private datesSubscription: Subscription;
  isMobileDevice: boolean;
  timeError: boolean = false;
  timeSlotError: boolean = false;
  timeAdjusted: boolean = false;
  restrictedStart: string[] = [];
  restrictedEnd: string[] = [];
  isResLoading: boolean = false;
  selectedMonth;
  areaTypeId;
  areaTypeName;
  sDates;
  areaTimezone;
  myBookings;
  areaSlots;  

  //For mybookings data
  start = this.moment().set('hour', 0).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');
  end = this.moment().add(1, 'month').set('hour', 23).set('minute', 59).set('seconds', 59).format('YYYY-MM-DDTHH:mm:ss');
  timezone;
  tooltip_Time = 0;
  tooltip_Date = 0;
  wkstnTypes = [];

  private previousMonth= 0;
  private bookingStartTime = '08:00 AM';
  private bookingEndTime = '05:00 PM';
  
  
  constructor(
    private modalController: ModalController,
    private device: DeviceService,
    public bll: ReserveBookingBll
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
    this.eventSubject.pipe().subscribe((date) => { 
      let start: string[] = [];
      let end: string[] = [];
      this.resetTimeSlots();
      this.dates$.pipe(first()).subscribe((restrictions)=>{
        this.bll.generateAndManageDatesConfig(restrictions,this.selectedMonth, date, this.organizer)
      })
      date.forEach((d) => { this.getTimeRestrictions(d, start, end); });
    });
  }

  ngOnInit(): void {  
    
    if(!this.organizer){
      this.bll.storage.getUser().then((user)=>{
        this.organizer ={ username:user.username, UserId:user.UserId, email:user.email }
      });
    }

    if(!this.startTime){
      //this.startTime = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');
      //this.endTime = this.moment().set('hour', 17).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');
    }
    this.isLoading$ = this.bll.isLoading$;
    this.dates$ = this.bll.dates$;
    this.selectedDates$ = this.bll.selectedDates$
    this.sDates = this.selectedDate ? [this.moment(this.selectedDate).format('YYYY-MM-DD')] : [this.moment().format('YYYY-MM-DD')]
    this.selectedDate = this.selectedDate ? [this.moment(this.selectedDate).format('YYYY-MM-DD')] : [this.moment().format('YYYY-MM-DD')]
    this.bll.preSelectedDate = this.sDates[0]
    //if(this.editAreaId){
    //  this.startTime = this.moment().set('hour', 8).set('minute', 0).format("hh:mm A");
    //  this.endTime = this.moment().set('hour', 17).set('minute', 0).format('hh:mm A');
    //}else{
    if(this.startTime){
      this.startTime = this.moment(this.startTime).format("hh:mm A");
      this.endTime = this.moment(this.endTime).format('hh:mm A');
      this.bll.startTime = this.moment(this.startTime, "hh:mm A").format("HH:mm");
      this.bll.endTime = this.moment(this.endTime, "hh:mm A").format("HH:mm");
    }
    //}
    
    this.timezone = this.zoneName;
    this.isCalendarLoading$ = this.bll.isCalendarLoading$;
    this.editAreaDetails$ = this.bll.editAreaDetails$;
    this.areaDetails$ = this.bll.areaDetails$
    this.areaBookedSlots$ = this.bll.areaBookedSlots$;
    this.bookings$ = this.bll.bookings$;
    let month = this.moment(this.sDates[0]).month() + 1;
    this.selectedMonth = month;
    this.bll.calDates = [];
    this.timeAdjusted = false;

    //this.resetTimeSlots();

    this.bll.getWkstnTypes().then((data:any) => {
      this.wkstnTypes = data;
      this.bll.wkstnTypes = this.wkstnTypes;
    });

    this.bll.getAreaDetails(this.areaId, false, this.organizer, this.source).then((areaDetail:any) => {
      this.floorId = areaDetail.FloorId;
      this.areaTypeId = areaDetail.areaTypeId;
      this.areaTypeName = areaDetail.areaTypeName;
      this.bll.areaTypeName = this.areaTypeName;
      this.areaTimezone = areaDetail.timezone;
   
      if(!areaDetail.o365_name){
        this.disableBooking = true
        this.sDates = []
        this.startTime  = null
        this.endTime  = null
      }else{
        this.bookingsSubscription = this.bookings$.pipe(skipWhile(value => value === null)).subscribe((bookings:any) => {
          this.myBookings = bookings;
          /*this.myBookings.forEach(booking=>{
            booking.areaTypeName = this.areas.find(area=>area.areaTypeId==booking.areaTypeId)?.areaTypeName;
          });*/
        })
        this.areaBookedSlots$.pipe(skipWhile(value => !value)).subscribe((slots) => {
          this.areaSlots = slots
        })
        
        this.bll.getMyBookings(this.start, this.end, this.timezone,this.organizer).then(()=>{
          let start: string[] = [];
          let end: string[] = [];
          if (this.editAreaId) {
            this.bll.getAreaDetails(this.editAreaId,true,'', this.source).then((data) => {
              this.bll.getDatesAvailability(month, this.floorId, this.sDates, this.areaId,this.organizer,true, this.areaTimezone).then(()=>{       

                  this.unselectDisabledDates(); 
                  if (this.sDates?.length > 0) {

                    this.bll.getCalendar(this.sDates[0], this.areaId, this.areaTypeId).then(() => { 
                        this.resetTimeSlots();
                        this.resetStartEndTime();
                        this.sDates.forEach((d) => { this.getTimeRestrictions(d, start, end); });
                    }).catch((error) => {
                        this.sDates.shift(); // Remove the first element from sDates
                        this.sDates = [...this.sDates];
                        this.bll.calendarError = false;
                    });

                  }
              });
            })
          }else{
            this.bll.getDatesAvailability(month, this.floorId, this.sDates, this.areaId,this.organizer,true,this.areaTimezone).then(()=>{
                this.bookingStartTime =  areaDetail.bookingStartTime;
                this.bookingEndTime = areaDetail.bookingEndTime;
                if(!this.startTime){
                  this.startTime = this.bookingStartTime;
                  this.endTime = this.bookingEndTime;
                }
                this.unselectDisabledDates();
                if (this.sDates?.length > 0 && this.sDates[0]!=null) {
                  if(this.source=='favorite'){
                    let sDate = this.bll.checkIfValidDate(this.sDates[0], this.organizer);
                    if(sDate){
                     this.sDates = [sDate];
                    }
                  }
                  

                  this.bll.getCalendar(this.sDates[0], this.areaId, this.areaTypeId).then(() => { 
                      this.resetTimeSlots();
                      this.resetStartEndTime();
                      this.sDates.forEach((d) => { this.getTimeRestrictions(d, start, end); });
                  }).catch((error) => {
                      this.sDates.shift(); // Remove the first element from sDates
                      this.sDates = [...this.sDates];
                      this.bll.calendarError = false;
                  });

                }else{
                  this.sDates = [];
                }
                
            });    
          }
         
        });
      }  
      
    })


    if(this.source!='map'){
          this.datesSubscription = this.selectedDates$.pipe().subscribe((dates)=>{
      this.sDates = dates;
    })

    // Subscribe to calendar options updates
    this.addSubscription(this.bll.dates$.pipe(skipWhile(value => value === null)).subscribe((restrictions) => {
      if (restrictions) {
        // Update FullCalendar options with new configuration
        /*this.fullCalendarOptions = {
          ...this.fullCalendarOptions,
          validRange: {
            start: this.bll.advanceBookingDate,
            end: this.bll.bookingLimitDate
          },
          events: this.bll.convertDaysConfigToEvents(this.bll.cal_options.daysConfig || []),
          hiddenDays: this.bll.disableWeeks
        };*/
      }
    }), 'calendarOptionsSub');
    }
  
    this.addSubscription(this.bll.daysConfig$.subscribe((date: any) => {
      this.calendar?.updateTodaysDate();
    }));
   
  }

  ngDoCheck(): void {
    if (this.calendar) {
      const currentDate = this.calendar.activeDate;
      const currentMonth = this.moment(currentDate).month() + 1;   
      if (!this.previousMonth || currentMonth !== this.previousMonth) {
        this.previousMonth = currentMonth;
        const event: any = {};
        event.newMonth = { months: currentMonth };
        this.onMonthChanged(event);
      }
    }
  }
  reserveSlot() {
    // this.setTimeSlots(this.startTime? this.moment(this.startTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss'): null, this.endTime? this.moment(this.endTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss'): null,
    //   this.restrictedStart, this.restrictedEnd);
    this.setTimeSlotError()
    if (!this.timeSlotError) {
      if (this.bookingUID) {
        this.bll.deleteBooking(this.editAreaId, this.bookingUID,this.areaId, this.sDates, this.startTime, this.endTime, this.modalController, this.organizer).then(() => {
         // this.bll.selectedDates = this.selectedDate ? [this.moment(this.selectedDate).format('YYYY-MM-DD')] : [this.moment().format('YYYY-MM-DD')];
          // this.modalController.dismiss();
        })
      }
      if (this.generalAdmissionId) {
        this.bll.deleteGeneralAdmission(this.generalAdmissionId,this.areaId, this.sDates, this.startTime, this.endTime, this.modalController,this.organizer).then(() => {
         // this.bll.selectedDates = this.selectedDate ? [this.moment(this.selectedDate).format('YYYY-MM-DD')] : [this.moment().format('YYYY-MM-DD')];
          //this.modalController.dismiss();
        });
      }
      
      if (!this.editAreaId){
        this.bll.reserveSlot(this.areaId, this.sDates, this.startTime, this.endTime, this.modalController,this.organizer)
      }

      
    } else return;

  }

  async onMonthChanged($event) {
    this.selectedMonth = $event.newMonth.months;
    this.bll.getDatesAvailability(this.selectedMonth, this.floorId, this.sDates,this.areaId,this.organizer, undefined,this.areaTimezone);
  }
  
  async onChange(e) {
   // this.selectedDates = e;
   // this.bll.selected$.next
   this.timeAdjusted = false;
   this.sDates = e
   this.sDates = this.sDates.sort((a, b) => {
                    return this.moment(a).diff(b);
                 });
   this.eventSubject.next(e);
   let start: string[] = [];
   let end: string[] = [];
   this.resetTimeSlots();
   this.sDates.forEach(async (d) => { 
    if(!this.bll.calDates.includes(d)){

      this.bll.getCalendar(d, this.areaId, this.areaTypeId).then(() => { 
        this.resetTimeSlots();
        this.resetStartEndTime();
        this.getTimeRestrictions(d, start, end); 
      }).catch((error) => {
          this.sDates = this.sDates.filter(date => date !== d);
          this.sDates = [...this.sDates];
          this.bll.calendarError = false;
      });
    }
    this.getTimeRestrictions(d, start, end); 
   });
  }

  async getTimeRestrictions(date: string, startRT, endRT) {
    if (date) this.isResLoading = true;
    if(this.areaSlots){
      Object.entries(this.areaSlots).forEach((datesBooked:any)=>{
        if(datesBooked[0] === this.moment(date).format('YYYY-MM-DD')){
          datesBooked[1].forEach((timeSlot)=>{
              // Convert the times to the area's timezone(APD-3838)
              let startTime = this._moment.tz(datesBooked[0]+'T'+timeSlot.startTime, this.areaTimezone).format("YYYY-MM-DDTHH:mm:ss")
              let endTime = this._moment.tz(datesBooked[0]+'T'+timeSlot.endTime, this.areaTimezone).format("YYYY-MM-DDTHH:mm:ss")
            if(!timeSlot.UID || this.bookingUID !== timeSlot.UID){
              startRT.push(startTime);
              endRT.push(endTime);  
            }
          })
        }  
      })
    }
   
    this.myBookings?.forEach((booking)=>{
        let startTime = this._moment.utc(booking.startDateTime).tz(this.areaTimezone).format('YYYY-MM-DDTHH:mm:ss');
        let endTime = this._moment.utc(booking.endDateTime).tz(this.areaTimezone).format('YYYY-MM-DDTHH:mm:ss');

        if(!booking.UID || this.bookingUID !== booking.UID){
          //if(!booking.areaTypeId || +booking.areaTypeId === this.areaTypeId ){
          //disable time

         
          //If selected area type is wotkstation and  booked area type is not work station
          if((!booking.organizer || booking.organizer==this.organizer)  && this.wkstnTypes.includes(this.areaTypeName) && !this.wkstnTypes.includes(booking.areaTypeName) ){
            return;
          }

          //If selected area type is not wotk station and  booked area type is work station
          if((!booking.organizer || booking.organizer==this.organizer)  && !this.wkstnTypes.includes(this.areaTypeName) && this.wkstnTypes.includes(booking.areaTypeName) ){
              return;
          }
        
          //We do not need to disable start and end time of already booked timeslots in case of edit flow
          if(booking.areaId==this.editAreaId){
            return;
          }
          

          let startDate = this.moment(startTime).format('YYYY-MM-DD') , endDate= this.moment(endTime).format('YYYY-MM-DD');

          //if(+booking.areaTypeId === this.areaTypeId ){
            //disable time

          //if start time and end time is on same date
          if (startDate === date && endDate === date) {
            startRT.push(startTime);
            endRT.push(endTime);
          }  //if start time is on selected date and end time is not
          else if (startDate === date && endDate !== date){
            startRT.push(startTime);
            endRT.push(this.moment().set('hour', 23).set('minute', 30).format("YYYY-MM-DDTHH:mm:ss"));
          }//if start time is not on selected date and end time is
          else if (startDate !== date && endDate === date){
            startRT.push(this.moment().set('hour', 0).set('minute', 0).format("YYYY-MM-DDTHH:mm:ss"));
            endRT.push(endTime);
          }
          /*}
          else  if((this.areaTypeName!== 'WKSTN' && this.areaTypeName!== 'Work Station') && booking.areaTypeId != "77"){
            //disable time

            //if start time and end time is on same date
            if ((this.moment(startTime).format('YYYY-MM-DD') === this.moment(date).format('YYYY-MM-DD')) &&
            (this.moment(endTime).format('YYYY-MM-DD') === this.moment(date).format('YYYY-MM-DD'))) {
              startRT.push(startTime);
              endRT.push(endTime);
            } //if start time is on selected date and end time is not
            else if ((this.moment(startTime).format('YYYY-MM-DD') === this.moment(date).format('YYYY-MM-DD')) &&
            (this.moment(endTime).format('YYYY-MM-DD') !== this.moment(date).format('YYYY-MM-DD'))){
              startRT.push(startTime);
              endRT.push(this.moment().set('hour', 23).set('minute', 30).format("YYYY-MM-DDTHH:mm:ss"));
            } //if start time is not on selected date and end time is
            else if ((this.moment(startTime).format('YYYY-MM-DD') !== this.moment(date).format('YYYY-MM-DD')) &&
            (this.moment(endTime).format('YYYY-MM-DD') === this.moment(date).format('YYYY-MM-DD'))){
              startRT.push(this.moment().set('hour', 0).set('minute', 0).format("YYYY-MM-DDTHH:mm:ss"));
              endRT.push(endTime);
            }
          }*/
        }
         
    })
    if (startRT.length > 0 && endRT.length > 0) {
      this.restrictedStart = startRT;
      this.restrictedEnd = endRT;
      this.restrictedStart = this.restrictedStart.filter((item, index, self) => self.indexOf(item) === index);
      this.restrictedEnd = this.restrictedEnd.filter((item, index, self) => self.indexOf(item) === index);
      //setting disable code
      if (this.sDates.length > 0){
          this.timeValuesStart.forEach((time) => {                
            for (let k = 0; k < startRT.length; k++) {
              let date  = this.moment(endRT[k]).format('YYYY-MM-DD') + 'T'
              if ((this.moment(date+time.mappedTime).isSameOrAfter(this.moment(startRT[k])) && this.moment(date+time.mappedTime).isBefore(this.moment(endRT[k])))) {
                if (!time.disabled){
                  time.disabled = true;
                }
              }
            }
          })

          this.timeValuesEnd.forEach((time) => {                
            for (let k = 0; k < startRT.length; k++) {
              let date  = this.moment(endRT[k]).format('YYYY-MM-DD') + 'T'
              if ((this.moment(date+time.mappedTime).isAfter(this.moment(startRT[k])) && this.moment(date+time.mappedTime).isSameOrBefore(this.moment(endRT[k])))) {
                //if (!time.disabled){
                  time.disabled = true;
                //}
              }
            }
          })
        }
        /*this.setTimeSlotError()
        if(this.timeSlotError === true){
          this.startTime = null
          this.endTime = null
          this.timeSlotError = false
        } */
    }
    this.resetStartEndTime();
    this.isResLoading = false;
  }

  resetTimeSlots() {
    this.timeValuesStart.forEach((timeSlot) => { timeSlot.disabled = !this.canBookInTime(timeSlot); });
    this.timeValuesEnd.forEach((timeSlot) => { timeSlot.disabled = !this.canBookInTime(timeSlot); });
  }

  resetStartEndTime(){
    if(!this.startTime || !this.endTime){
       
    }else if(!this.timeValuesStart.find(i=> i.timeValue==this.startTime).disabled && !this.timeValuesEnd.find(i=> i.timeValue==this.endTime).disabled && !this.hasBookedTimeBetween(this.startTime, this.endTime)){ 
       //Do not change if selected start and end time do not have any issue
       this.timeAdjusted = this.timeAdjusted || false;
    }else if(!this.timeValuesStart.find(i=> i.timeValue==this.bookingStartTime).disabled && !this.timeValuesEnd.find(i=> i.timeValue==this.bookingEndTime).disabled && !this.hasBookedTimeBetween(this.bookingStartTime, this.bookingEndTime)){
        this.startTime = this.bookingStartTime;
        this.endTime = this.bookingEndTime;
        this.timeAdjusted = this.timeAdjusted || true;
    }else if(this.timeValuesStart.find(i=>i.disabled==false) && this.moment(this.timeValuesStart.find(i=>i.disabled==false).timeValue,'hh:mm A').isBefore(this.moment('11:30 PM','hh:mm A')) ){
      this.timeAdjusted = this.timeAdjusted || true;
      if(this.timeValuesStart.find(i=> i.timeValue == this.bookingStartTime).disabled == false){
        this.startTime = this.bookingStartTime;
      }else if(this.timeValuesStart.find(i=> this.moment(i.timeValue,'hh:mm A').isAfter(this.moment(this.bookingStartTime,'hh:mm A')))){
        this.startTime = this.timeValuesStart.find(i=> this.moment(i.timeValue,'hh:mm A').isAfter(this.moment(this.bookingStartTime,'hh:mm A')) && i.disabled==false).timeValue;
      }else{
        this.startTime = this.timeValuesStart.find(i=>i.disabled==false).timeValue;
      }

      if(this.moment(this.startTime,'hh:mm A').isBefore(this.moment(this.bookingEndTime,'hh:mm A')) && this.hasBookedTimeBetween(this.startTime, this.bookingEndTime)){
         let index = this.timeValuesEnd.findIndex(i=> this.moment(i.timeValue,'hh:mm A').isAfter(this.moment(this.startTime,'hh:mm A')) && i.disabled==false);
         if(index>0){
           this.endTime = this.timeValuesEnd[index].timeValue;
         }
      }else if(this.moment(this.startTime,'hh:mm A').isSameOrAfter(this.moment(this.bookingEndTime,'hh:mm A'))){
        let endTimeSlot = this.timeValuesEnd.find(i=> this.moment(i.timeValue,'hh:mm A').isAfter(this.moment(this.startTime,'hh:mm A')) && this.canBookInTime(i));
        if(endTimeSlot){
          this.endTime = endTimeSlot.timeValue;
        }else if(this.startTime=='11:30 PM' && this.timeValuesStart.find(i=> i.disabled==false)){
          this.startTime = this.timeValuesStart.find(i=> i.disabled==false).timeValue;
          let endTimeSlot = this.timeValuesEnd.find(i=> this.moment(i.timeValue,'hh:mm A').isAfter(this.moment(this.startTime,'hh:mm A')) && this.canBookInTime(i));
          if(endTimeSlot){
            this.endTime = endTimeSlot.timeValue;
          }
        }
      }else if(!this.hasBookedTimeBetween(this.startTime, this.bookingEndTime)){
        this.endTime = this.bookingEndTime;
      }else{
        this.startTime = null;
        this.endTime =  null;
      }
   
    }else{
      this.startTime = null;
      this.endTime =  null;
    }
    this.setTimeSlotError();
  }


  timeChange() {
    let st = this.startTime? this.moment(this.startTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss'): null;
    let et = this.endTime? this.moment(this.endTime, 'hh:mm A').format('YYYY-MM-DDTHH:mm:ss'): null;
    if (this.moment(st).isAfter(et) || this.moment(st).isSame(et) ) {
      this.timeError = true;
    } else this.timeError = false;
    if (this.restrictedStart.length > 1)
      this.restrictedStart = this.sortContainer();

      this.setTimeSlotError();
      this.timeAdjusted = false;
   // this.setTimeSlots(st, et, this.restrictedStart, this.restrictedEnd);
  }

  sortContainer() {
    let sortedData = this.restrictedStart;
    let i = 0;
    while (i < sortedData.length) {
      if (i !== sortedData.length - 1)
        if (new Date(sortedData[i]).getHours() > new Date(sortedData[i + 1]).getHours()) {
          let temp = sortedData[i];
          sortedData[i] = sortedData[i + 1];
          sortedData[i + 1] = temp;
        }
      i += 1;
    }
    return sortedData;
  }

  setTimeSlotError(){
    //if any time slot in between selected start time and end time is disabled, error is true
    this.timeSlotError = this.hasBookedTimeBetween();
  }

  hasBookedTimeBetween(startTime = this.startTime, endTime = this.endTime){
    let hasBooked = false
    if(startTime && endTime){  
      let st = this.timeValuesStart.findIndex((time)=>{return time.timeValue == startTime})
      let et = this.timeValuesEnd.findIndex((time)=>{return time.timeValue == endTime})
      if( st!=-1 && et!=-1 && st < et){
          for (let i = st+1 ; i <et; i++){
           if(this.timeValuesStart[i].disabled || this.timeValuesEnd[i].disabled) {
            hasBooked = true
           }
          }
      }
    }
    return hasBooked;
  }
    
  canBookInTime(time){
    //this.areaTimezone = 'Asia/Kuala_Lumpur'
    let date = this.sDates.length>0 ? this.sDates[0] : undefined;
    if (this.moment(date).format('YYYY-MM-DD') === this.moment().format('YYYY-MM-DD')) {
      return true;
    }
    if(date && time && this.areaTimezone){
      let tzTime = this._moment.tz(date +' '+ time.timeValue, 'YYYY-MM-DD hh:mm A', this.areaTimezone);
      return tzTime.isAfter(this._moment.tz(new Date(), this.areaTimezone));
    }
    return false;
  }

  unselectDisabledDates(){
    if (this.bll.calOptions?.daysConfig) {
      this.sDates = this.sDates.filter(date => {
        const dateConfig = this.bll.calOptions.daysConfig.find(config => 
          this.moment(config.date).format('YYYY-MM-DD') === this.moment(date).format('YYYY-MM-DD')
        );
        return !dateConfig?.disable;
      });
    }
  }

  onDateSelected(date: Date) {
    const dateString = date.toDateString();
    const index = this.selectedDates.findIndex(
      d => d.toDateString() === dateString
    );
    if (index > -1) {
      // Deselect if already selected
      this.selectedDates.splice(index, 1);
    } else {
      // Select new date
      this.selectedDates.push(date);
    }
    // Update calendar and time slots after selection
    this.sDates = this.selectedDates.map(d => this.moment(d).format('YYYY-MM-DD'));
    this.onChange(this.sDates);
  }

  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {

    if (view === 'month') {
      const dateString = cellDate.toDateString();
      if(this.selectedDates.some(selected => selected.toDateString() === dateString)) {
        return 'cal-selected';
      }
      return this.bll.dateClass(cellDate, view);
    }

    return '';
  };
  

  // setTimeSlots(st, et, restrictedStart, restrictedEnd) {
  //   debugger
  //   // If booking is one and if selected start and end time has disable slots in between
  //   if(st && et){
  //     if (restrictedStart.length > 0 && restrictedStart.length === 1) {
  //       if ((new Date(st).getHours() <= new Date(restrictedStart[0]).getHours() && new Date(et).getHours() > new Date(restrictedStart[0]).getHours()) ||
  //         (new Date(st).getHours() >= new Date(restrictedEnd[0]).getHours() && new Date(et).getHours() < new Date(restrictedEnd[0]).getHours())) {
  //         this.timeSlotError = true;
  //       }
  //       else this.timeSlotError = false;
  //     }
  //     // If there are multiple bookings
  //     else if (restrictedStart.length > 1 && restrictedEnd.length > 1) {
  //       //Selected start and end time does not have disable slots in between
  //       if ((new Date(st).getHours() < new Date(restrictedStart[0]).getHours() && new Date(et).getHours() <= new Date(restrictedStart[0]).getHours()) ||
  //         (new Date(st).getHours() > new Date(restrictedStart[restrictedStart.length - 1]).getHours() &&
  //           new Date(et).getHours() > new Date(restrictedStart[restrictedStart.length - 1]).getHours())) {
  //         this.timeSlotError = false;
  //         return;
  //       } else this.timeSlotError = true;
  //       // 
  //       for (let i = restrictedStart.length >= 2 ? 0 : 1; i < restrictedStart.length; i++) {
  //         if (i !== restrictedStart.length - 1) {
  //           if ((new Date(st).getHours() >= new Date(restrictedStart[i]).getHours() && new Date(et).getHours() >= new Date(restrictedStart[i]).getHours()) &&
  //             (new Date(st).getHours() <= new Date(restrictedStart[i + 1]).getHours() && new Date(et).getHours() <= new Date(restrictedStart[i + 1]).getHours())) {
  //             this.timeSlotError = false;
  //           }
  //           else this.timeSlotError = true;
  //         }
  //       }
  //     } else {
  //       // No time restriction applied, either date is not selected or there is no booking on that date
  //       this.timeSlotError = false;
  //     }

  //   }
    
  // }

  closeModal() {
    this.isLoading$.subscribe((res)=>{
      if(res==false){
        this.modalController.dismiss(true);
      }
    })
  }

  onDestroy() {
    if (this.bookingsSubscription) {
      this.bookingsSubscription.unsubscribe();
    }
    if(this.datesSubscription) {
      this.datesSubscription.unsubscribe();
    }
    super.onDestroy();
  }

}