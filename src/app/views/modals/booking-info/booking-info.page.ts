import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { take } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { DeviceService } from '../../../services/device/device.service';
import { ToastService } from '../../../services/toast/toast.service';
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { ReserveBookingPage } from '../../modals/reserve-booking/reserve-booking.page';
import { BookingInfoBll } from './booking-info.bll';
import { AreaDetails } from './booking-info.model';

@Component({
  standalone: true,
  selector: 'app-booking-info',
  templateUrl: './booking-info.page.html',
  styleUrls: ['./booking-info.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    MatDialogModule,
    MatIconModule,
    TranslateModule
  ],
  providers: [BookingInfoBll]
})
export class BookingInfoPage extends BasePage implements OnInit {

  @Input() myBooking: any;
  @Input() isGeneralAdmission: boolean;
  @Input() isScanSpace: boolean;
  @Input() areaId: number;
  @Input() isCalendar: boolean;

  isMobileDevice: boolean;
  isLoading: boolean;
  isChanged: boolean = false;
  isFavorite: number;
  form: FormGroup;
  startDate: string;
  endDate: string;
  allowedBooking: boolean = true;
  isBeforeCurrentDate: boolean = false;
  UID: any;
  checkIn: boolean = false;
  isCheckedIn: boolean = false;
  showCheckinInfo: boolean = false;
  hasAreaDetails: boolean;

  get amenities(): any[] {
    return this.getControl('amenities').value;
  }

  constructor(
    private reserveModal: ModalController,
    private modalController: ModalController,
    private formBuilder: FormBuilder,
    private device: DeviceService,
    private nav: NavController,
    private toast: ToastService,
    private dialog: MatDialog,
    public bll: BookingInfoBll
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    if (!this.isScanSpace) {
      if (!this.isCalendar) {
        this.startDate = this.myBooking.startDateTime ? this.moment(this.myBooking.startDateTime).format('MM/DD/YYYY hh:mm a (ddd)') : null;
        this.endDate = this.myBooking.endDateTime ? this.moment(this.myBooking.endDateTime).format('MM/DD/YYYY hh:mm a (ddd)') : null;
      } else {
        this.startDate = this.myBooking.startDateTime ? this.myBooking.startDateTime : null;
        this.endDate = this.myBooking.endDateTime ? this.myBooking.endDateTime : null;
      }
      if (this.myBooking.genAd) {
        if (this.moment(this.myBooking.startDateTime).startOf('day').isBefore(this.moment().startOf('day'))) {
          this.isBeforeCurrentDate = true;
        }
      } else if (this.endDate) {
        if (this.moment(this.endDate).tz(this.myBooking.timeZone).isBefore(this.moment().tz(this.myBooking.timeZone))) {
          this.isBeforeCurrentDate = true;
        }
      } else if (this.myBooking.date) {
        if (this.moment(this.myBooking.date).startOf('day').isBefore(this.moment().startOf('day'))) {
          this.isBeforeCurrentDate = true;
        }
      }
    }

    if (this.isScanSpace) {
      this.subscribeAreaDetails();
      this.getAreaDetails();
    } else if (this.myBooking.areaId) {
      this.subscribeAreaDetails();
      this.getAreaDetails();
    } else {
      this.getFloorDetails();
    }
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      location: [{ value: '', disabled: true }],
      building: [{ value: '', disabled: true }],
      floor: [{ value: '', disabled: true }],
      areaName: [{ value: '', disabled: true }],
      amenities: [{ value: [], disabled: true }],
      startDateTime: [{ value: '', disabled: true }],
      endDateTime: [{ value: '', disabled: true }],
      date: [{ value: '', disabled: true }],
      checkInTime: [{ value: '', disabled: true }],
      lastUsed: [{ value: '', disabled: true }],
      capacity: [{ value: '', disabled: true }]
    });
  }

  getControl(key: string): FormControl {
    return this.form.get(key) as FormControl;
  }

  private subscribeAreaDetails(): void {
    this.hasAreaDetails = true;
    this.addSubscription(this.bll.areaDetails$.subscribe((a: AreaDetails) => {
      if (a) {
        this.checkIn = a.checkIn;
        this.getControl('location').setValue(a.locationName);
        this.getControl('building').setValue(a.buildingName);
        this.getControl('floor').setValue(a.floorName);
        this.allowedBooking = a.o365_name ? true : false;
        const arr = [];
        a.amenities.forEach((am) => {
          arr.push(am.Name);
        })
        this.getControl('amenities').setValue(arr);
        this.getControl('startDateTime').setValue(this.startDate);
        this.getControl('endDateTime').setValue(this.endDate);
        this.getControl('areaName').setValue(a.areaName);
        if (this.checkIn == false && a.checkInTime != null) {
          const time = this._moment.utc(a.checkInTime).tz(this.zoneName).format('MM/DD/YYYY hh:mm a (ddd)');
          this.getControl('checkInTime').setValue(time);
          this.showCheckinInfo = true;
        }
        if (a.lastUsed != null) {
          const time = this._moment.utc(a.lastUsed).tz(this.zoneName).format('MM/DD/YYYY hh:mm a (ddd)');
          this.getControl('lastUsed').setValue(time);
        }
        this.getControl('capacity').setValue(a.capacity);
        if (this.checkIn == false && this.moment(this.endDate).tz(this.myBooking.timeZone).startOf('day').isSame(this.moment().tz(this.myBooking.timeZone).startOf('day'))) {
          this.isCheckedIn = true;
        } else {
          this.isCheckedIn = false;
        }
        this.isFavorite = a.isFavorite;
        this.UID = a.UID;
      }
    }), 'areaDetailsSub');
  }

  private getAreaDetails(): void {
    this.bll.getAreaDetails(this.isScanSpace ? this.areaId : this.myBooking.areaId, this.myBooking?.UID);
  }

  private getFloorDetails(): void {
    this.bll.getFloorDetails(this.myBooking.FloorId, this.myBooking.Id);
    this.addSubscription(this.bll.floorDetails$.subscribe((f: any) => {
      if (f?.message == 'You are not allowed to book in this floor') {
        this.allowedBooking = false;
        this.toast.presentToast(f.message);
      }
      const d = f?.data;
      if (d) {
        this.getControl('location').setValue(d.locationName);
        this.getControl('building').setValue(d.buildingName);
        this.getControl('floor').setValue(d.floorName);
        this.checkIn = d.checkIn;

        if (this.checkIn == false && d.checkInTime != null) {
          const time = this._moment.utc(d.checkInTime).tz(this.zoneName).format('MM/DD/YYYY hh:mm a (ddd)');
          this.getControl('checkInTime').setValue(time);
          this.showCheckinInfo = true;
        }

        if (this.isCalendar) {
          this.getControl('date').setValue(this.moment(this.startDate).format('MMM DD, YYYY (ddd)'));
          if (!this.checkIn && this.moment(this.startDate).startOf('day').isSame(this.moment().startOf('day'))) {
            this.isCheckedIn = true;
          } else {
            this.isCheckedIn = false;
          }
        }
        else {
          this.getControl('date').setValue(this.moment(this.myBooking.date).format('MMM DD, YYYY (ddd)'));
          if (!this.checkIn && this.moment(this.myBooking.date).startOf('day').isSame(this.moment().startOf('day'))) {
            this.isCheckedIn = true;
          } else {
            this.isCheckedIn = false;
          }
        }
      }
    }), 'formSub');
  }

  async doCheckIn(): Promise<void> {
    this.isChanged = true;
    if (this.isScanSpace) {
      await this.bll.bookingCheckIn(this.areaId.toString(), this.UID);
    }
    else if (this.myBooking.areaId) {
      await this.bll.bookingCheckIn(this.myBooking.areaId, this.myBooking.UID);
    }
    else {
      this.bll.generalAdmissionCheckIn(this.myBooking.FloorId, this.myBooking.Id);
    }
    this.modalController.dismiss({ isEditBooking: false, isChanged: true });
  }

  addFavorite(): void {
    this.isChanged = true;
    this.bll.addFavorite(this.isScanSpace ? this.areaId : this.myBooking.areaId);
    this.isFavorite = 1;
  }

  removeFavorite(): void {
    this.isChanged = true;
    this.bll.removeFavorite(this.isScanSpace ? this.areaId : this.myBooking.areaId);
    this.isFavorite = 0;
  }

  editBooking(): void {
    let date: any;
    if (this.myBooking.startDateTime) {
      date = this.myBooking.areaId ? this.moment(this.myBooking.startDateTime).utc().tz(this.myBooking.timeZone).format('YYYY-MM-DD') : this.moment(this.startDate).format('YYYY-MM-DD');
    }
    if (this.myBooking.date) {
      date = this.myBooking.areaId ? this.moment(this.startDate).format('YYYY-MM-DD') : this.myBooking.date;
    }
    this.modalController.dismiss({ isEditBooking: true });
    if (this.isMobileDevice)
      this.nav.navigateForward('tabs/map',
        {
          state: {
            floorId: this.myBooking.FloorId,
            date: date,
            startTime: this.myBooking.areaId ? this.moment(this.myBooking.startDateTime).utc().tz(this.myBooking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: this.myBooking.areaId ? this.moment(this.myBooking.endDateTime).utc().tz(this.myBooking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            timeZone: this.myBooking.timeZone,
            fromEditBooking: true,
            UID: this.myBooking.areaId ? this.myBooking.UID : null,
            generalAdmissionId: !this.myBooking.areaId ? this.myBooking.Id : null,
            areaId: this.myBooking.areaId
          }
        });
    else
      this.nav.navigateForward('map',
        {
          state: {
            floorId: this.myBooking.FloorId,
            date: date,
            startTime: this.myBooking.areaId ? this.moment(this.myBooking.startDateTime).utc().tz(this.myBooking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: this.myBooking.areaId ? this.moment(this.myBooking.endDateTime).utc().tz(this.myBooking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            timeZone: this.myBooking.timeZone,
            fromEditBooking: true,
            UID: this.myBooking.areaId ? this.myBooking.UID : null,
            generalAdmissionId: !this.myBooking.areaId ? this.myBooking.Id : null,
            areaId: this.myBooking.areaId
          }
        });
  }

  navigateToMap(booking, groupId?) {
    if (this.isMobileDevice)
      this.nav.navigateForward('tabs/map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.areaId ? this.moment(booking.startDateTime).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date ? booking.date : this.moment(booking.startDateTime).format('YYYY-MM-DD'),
            userId: booking.Id,
            groupId: groupId,
            startTime: booking.areaId ? this.moment(booking.startDateTime).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.areaId ? this.moment(booking.endDateTime).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            timeZone: this.myBooking.timeZone,
            fromCommunity: booking.areaId ? true : false,
            isFromCommunityGA: booking.areaId ? false : true,
          }
        });
    else
      this.nav.navigateForward('map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.areaId ? this.moment(booking.startDateTime).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date ? booking.date : this.moment(booking.startDateTime).format('YYYY-MM-DD'),
            userId: booking.Id,
            groupId: groupId,
            startTime: booking.areaId ? this.moment(booking.startDateTime).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.areaId ? this.moment(booking.endDateTime).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            timeZone: this.myBooking.timeZone,
            fromCommunity: booking.areaId ? true : false,
            isFromCommunityGA: booking.areaId ? false : true
          }
        });
    this.modalController.dismiss({ isEditBooking: true });
  }

  cancelBooking(): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Cancel Booking',
      question: `Are you sure you want to cancel this booking for <strong>${this.myBooking.areaName}<strong>?`,
      message: '',
      positiveButtonText: 'Cancel Booking',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.isChanged = true;
        if (this.myBooking.areaId) {
          this.bll.cancelBooking(this.myBooking.areaId, this.myBooking.UID, this.modalController);
        } else {
          this.bll.cancelGeneralAdmission(this.myBooking.Id, this.modalController)
        }
      });
  }

  async openReserveAreaModal() {
    const modal = await this.reserveModal.create({
      component: ReserveBookingPage,
      breakpoints: [0, 0.2, 0.5, 1],
      initialBreakpoint: 1.0,
      componentProps: {
        areaId: this.areaId
      }
    });
    modal.onDidDismiss().then((data) => {
      if (!data.data) {
        this.modalController.dismiss({
          isFavorite: this.bll.isFav,
          removedFavorite: this.bll.remFav,
          isEditBooking: false,
          isChanged: true
        });
      }
    });
    return await modal.present();
  }

  closeModal(): void {
    if (this.isLoading) {
      return;
    }
    this.modalController.dismiss({
      isFavorite: this.bll.isFav,
      removedFavorite: this.bll.remFav,
      isEditBooking: false,
      isChanged: this.isChanged
    });
  }

}
