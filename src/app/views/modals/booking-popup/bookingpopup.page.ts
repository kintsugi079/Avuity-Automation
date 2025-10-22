import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { Observable } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { DeviceService } from '../../../services/device/device.service';
import { BookingDetails } from '../../calendar/calendar.model';
import { BookingPopupBll } from './bookingpopup.bll';

@Component({
  standalone: true,
  selector: 'app-booking-popup',
  templateUrl: './bookingpopup.page.html',
  styleUrls: ['./bookingpopup.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatIconModule,
    TranslateModule
  ],
  providers: [BookingPopupBll]
})
export class BookingPopupPage extends BasePage implements OnInit {

  isMobileDevice: boolean;

  @Input() dateString: any;
  @Input() mybooking: any;
  @Input() communityBookings$: Observable<BookingDetails[]>;
  @Input() generalAdmissions: any;
  @Input() isGeneralAdmission: boolean;
  isLoading$: Observable<boolean>;
  checkIn: boolean = false;
  menu: any = null;
  isBeforeCurrentDate: boolean = false;
  isCheckedIn: boolean = false;
  allowedBooking: boolean = true;

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  constructor(
    private modalController: ModalController,
    private device: DeviceService,
    private nav: NavController,
    public bll: BookingPopupBll
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$;
  }

  navigateToMapfromBooking(date, booking) {
    this.modalController.dismiss({ isEditBooking: true })
    if (this.isMobileDevice) {
      this.nav.navigateForward('tabs/map',
        {
          state: {
            floorId: booking.FloorId,
            date: this.moment(date).format('YYYY-MM-DD'),
            fromViewMap: true
            /*buldingId: booking.BuildingId, //Commented to fix APD-3737
            floorId: booking.FloorId,
            date: this.moment(date).format('YYYY-MM-DD'),
            UID: booking.UID,
            startTime: booking.startDateTime,
            endTime: booking.endDateTime,
            areaId: booking.areaId,
            fromBookings: booking.areaId ? true : false*/
          }
        });
    }
    else {
      this.nav.navigateForward('map',
        {
          state: {
            floorId: booking.FloorId,
            date: this.moment(date).format('YYYY-MM-DD'),
            fromViewMap: true,
            /*buldingId: booking.BuildingId, //Commented to fix APD-3737
            floorId: booking.FloorId,
            date: this.moment(date).format('YYYY-MM-DD'),
            UID: booking.UID,
            startTime: booking.startDateTime,
            endTime: booking.endDateTime,
            areaId: booking.areaId,
            fromBookings: booking.areaId ? true : false*/
          }
        });
    }
  }

  ToggleMenuState(mybooking) {
    if (mybooking.areaId) {
      if (this.menu !== mybooking.UID)
        this.menu = mybooking.UID;
      else
        this.menu = null;
    } else {
      if (this.menu !== mybooking.Id)
        this.menu = mybooking.Id;
      else
        this.menu = null;
    }
    if (mybooking.areaId) {
      this.getAreaDetails(mybooking);
      if (this.moment(mybooking.endDateTime).tz(mybooking.timeZone).isBefore(this.moment().tz(mybooking.timeZone))) { this.isBeforeCurrentDate = true }
    }
    else {
      this.getFloorDetails(mybooking);
      if (this.moment(mybooking.date).startOf('day').isBefore(this.moment().startOf('day'))) { this.isBeforeCurrentDate = true }
    }
  }

  onChangeSelection(booking, i) {
    if (i == '0') { this.CheckIn(booking); }
    if (i == '1') { this.editBooking(booking); }
    else if (i == '2') {
      this.cancelBooking(booking);
    }
  }

  async getAreaDetails(booking) {
    this.bll.getAreaDetails(booking.areaId, booking.UID);
    this.addSubscription(this.bll.areaDetails$.subscribe((a) => {
      if (a) {
        this.checkIn = a.checkIn;
        if (this.checkIn === false && this.moment(booking.endDateTime).tz(booking.timeZone).format('YYYY-MM-DD') === this.moment().tz(booking.timeZone).format('YYYY-MM-DD')) {
          this.isCheckedIn = true;
        }
        this.allowedBooking = a.o365_name ? true : false;
      }
    }), 'areaDetailsSub');
  }

  async getFloorDetails(booking) {
    this.bll.getFloorDetails(booking.FloorId, booking.Id);
    this.addSubscription(this.bll.floorDetails$.subscribe((f) => {
      if (f) {
        this.checkIn = f.checkIn;
        if (this.checkIn === false && this.moment(booking.date).format('YYYY-MM-DD') === this.moment().format('YYYY-MM-DD')) {
          this.isCheckedIn = true;
        }
      }
    }), 'floorDetailSub');
  }

  cancelBooking(mybooking) {
    if (mybooking.areaId) {
      this.bll.cancelBooking(mybooking.areaId, mybooking.UID);
    } else {
      this.bll.cancelGeneralAdmission(mybooking.Id)
    }
    this.modalController.dismiss({ isEditBooking: false });
  }

  editBooking(myBooking) {
    let date = myBooking.areaId ? this.moment(myBooking.startDateTime).utc().tz(myBooking.timeZone).format('YYYY-MM-DD') : myBooking.date
    this.modalController.dismiss({ isEditBooking: true });
    if (this.isMobileDevice)
      this.nav.navigateForward('tabs/map',
        {
          state: {
            floorId: myBooking.FloorId,
            date: date,
            startTime: myBooking.areaId ? this.moment(myBooking.startDateTime).utc().tz(myBooking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: myBooking.areaId ? this.moment(myBooking.endDateTime).utc().tz(myBooking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromEditBooking: true,
            UID: myBooking.UID,
            generalAdmissionId: myBooking.Id,
            areaId: myBooking.areaId
          }
        });
    else
      this.nav.navigateForward('map',
        {
          state: {
            floorId: myBooking.FloorId,
            date: date,
            startTime: myBooking.startDateTime,
            endTime: myBooking.endDateTime,
            fromEditBooking: true,
            UID: myBooking.UID,
            generalAdmissionId: myBooking.UID,
            areaId: myBooking.areaId
          }
        });
  }


  CheckIn(mybooking) {
    if (mybooking.areaId)
      this.bll.bookingCheckIn(mybooking.areaId, mybooking.UID);
    else
      this.bll.generalAdmissionCheckIn(mybooking.FloorId, mybooking.Id)
    this.modalController.dismiss({
      isEditBooking: false
    });
  }

  navigateToMap(booking, groupId?) {
    if (this.isMobileDevice)
      this.nav.navigateForward('tabs/map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.AreaId ? this.moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date,
            userId: booking.UserId,
            groupId: groupId,
            startTime: booking.AreaId ? this.moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.AreaId ? this.moment(booking.EndTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromCommunity: booking.AreaId ? true : false,
            isFromCommunityGA: booking.AreaId ? false : true,
          }
        });
    else
      this.nav.navigateForward('map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.AreaId ? this.moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date,
            userId: booking.UserId,
            groupId: groupId,
            startTime: booking.AreaId ? this.moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.AreaId ? this.moment(booking.EndTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromCommunity: booking.AreaId ? true : false,
            isFromCommunityGA: booking.AreaId ? false : true
          }
        });
    this.modalController.dismiss({ isEditBooking: true });
  }

  closeModal() {
    this.modalController.dismiss();
  }
}
