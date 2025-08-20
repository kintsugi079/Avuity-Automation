import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { ModalController } from '@ionic/angular';
import moment from 'moment-timezone';
import { Observable, take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';
import { UsageBookingService } from '../../../services/usage-booking/usage-booking.service';
import { CreateEditBll } from './create-edit.bll';

/** Error when invalid control is dirty, touched, or submitted. */
export class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  standalone: false,
  selector: 'app-create-edit',
  templateUrl: './create-edit.page.html',
  styleUrls: ['./create-edit.page.scss'],
  providers: [CreateEditBll]
})
export class CreateEditPage implements OnInit {
  
  emailFormControl = new FormControl('', [Validators.required]);
  matcher = new MyErrorStateMatcher();

  location: string;

  // @Input() locationList: any;
  @Input() actionType: string;
  @Input() loading: boolean;
  @Input() reportData: any;
  @Input() id: number;
  @Input() reportType: string;

  locationList: any;
  selectedLocation;
  locId;
  isLoading$: Observable<boolean>;
  toggle: boolean = false;
  booking: number = 0;
  reportTime: string;
  emails;

  constructor(
    private modalController: ModalController,
    public bll: CreateEditBll,
    private api: ApiService,
    private usageBooking: UsageBookingService,
    private toast: ToastService
  ) { }

  async ngOnInit(): Promise<void> {
    this.locationList = this.usageBooking.locationList;
    if (this.actionType === 'Create') {
      this.selectedLocation = null;
      this.reportTime = moment().set('hour', 8).set('minute', 0).set('seconds', 0).format("YYYY-MM-DDTHH:mm:ss");
    }
    else {
      this.selectedLocation = this.reportData[0].location;
      let time = this.reportData[0].reportTime.split(':', 2);
      this.reportTime = moment(this.reportData[0].reportTime, 'hh:mm a').format('YYYY-MM-DDTHH:mm:ss');
      this.toggle = this.reportData[0].booking == 1 ? true : false;
      this.emails = this.reportData[0].emails;
    }
    if(this.reportType=="booking"){
      this.toggle = true;
      this.booking = 1;
    }
    this.isLoading$ = this.bll.isLoading$;
  }

  // public async onLocationChange(locationId) {
  //   let location = locationId.detail.value;
  //   this.selectedLocation = location;
  //   if (!locationId || locationId === '') { this.selectedLocation = null; }
  // }

  toggleChange() { this.booking = this.toggle ? 1 : 0; }

  closeModal() {
    this.modalController.dismiss({
      reportCreated: false,
      modalClosed: true
    });
  }

  UpdateReport() {
    this.selectLocationId();
    this.booking = this.toggle ? 1 : 0;
    const formData = new FormData();
    formData.append('id', this.id.toString());
    formData.append('LocationId', this.locId);
    formData.append('reportTime', moment(this.reportTime).format('hh:mm A'));
    formData.append('booking', this.booking.toString());
    formData.append('emails', this.emails);
    if (this.reportType == 'booking')
      formData.append('type', 'BOOKING');
    let url: string = `usage-and-booking/update-daily-reports`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      if (res.message == 'Success') {
        this.modalController.dismiss({ reportCreated: true, modalClosed: false })
      }
      else {
        this.modalController.dismiss({ reportCreated: false, modalClosed: false })
      }
    }, (error) => {
      switch (error.error?.statusCode) {
        case 400:
          this.toast.presentToast(error.error?.message, 2000);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
          break;
      }
    });
  }

  CreateReport() {
    this.selectLocationId();
    this.booking = this.toggle ? 1 : 0;
    const formData = new FormData();
    formData.append('LocationId', this.locId);
    formData.append('reportTime', moment(this.reportTime).format('hh:mm A'));
    formData.append('booking', this.booking.toString());
    formData.append('emails', this.emails);
    if (this.reportType == 'booking')
      formData.append('type', 'BOOKING');
    let url: string = `usage-and-booking/create-daily-reports`;
    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      if (res.message == 'Success') {
        this.modalController.dismiss({ reportCreated: true, modalClosed: false })
      }
      else {
        this.modalController.dismiss({ reportCreated: false, modalClosed: false })
      }
    }, (error) => {
      switch (error.error?.statusCode) {
        case 400:
          this.toast.presentToast(error.error?.message, 2000);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
          break;
      }
    });
  }

  selectLocationId() {
    this.locationList.forEach((location) => {
      if (location.locationName == this.selectedLocation) {
        this.locId = location.LocationId;
      }
    })
  }
}
