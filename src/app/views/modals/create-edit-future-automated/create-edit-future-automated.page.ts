import { Component, Input, OnInit } from '@angular/core';
import { FormControl, FormGroupDirective, NgForm, Validators } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { ModalController } from '@ionic/angular';
import moment from 'moment-timezone';
import { take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';
import { UsageBookingService } from '../../../services/usage-booking/usage-booking.service';
import { frequencyData } from '../../reports/future-booking/futurebooking.model';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';

/** Error when invalid control is dirty, touched, or submitted. */
export class MyErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null, form: FormGroupDirective | NgForm | null): boolean {
    const isSubmitted = form && form.submitted;
    return !!(control && control.invalid && (control.dirty || control.touched || isSubmitted));
  }
}

@Component({
  standalone: true,
  selector: 'app-create-edit-future-automated',
  templateUrl: './create-edit-future-automated.page.html',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatFormFieldModule,
    MatInputModule,
    TranslateModule
  ]
})
export class CreateEditFAPage implements OnInit {

  emailFormControl = new FormControl('', [Validators.required]);
  matcher = new MyErrorStateMatcher();

  location: string;

  // @Input() locationList: any;
  @Input() actionType: string;
  @Input() loading: boolean;
  @Input() reportData: any;
  @Input() days: any;
  @Input() id: number;
  @Input() reportType: string;

  locationList: any;
  selectedLocation;
  selectedFrequency;
  dayOfWeek;
  frequency: frequencyData[] = [
    { name: 'Weekly', value: 'weekly' },
    { name: 'Daily', value: 'daily' }
  ]
  locId;
  frequencyValue;
  dayValue;
  toggle: boolean = false;
  booking: number = 0;
  reportTime: string;
  emails;

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private modalController: ModalController,
    private usageBooking: UsageBookingService
  ) {
    // noop
  }

  async ngOnInit(): Promise<void> {
    this.locationList = this.usageBooking.locationList;
    if (this.actionType === 'Create') {
      this.selectedLocation = null;
      this.selectedFrequency = 'Weekly';
      this.reportTime = moment().set('hour', 8).set('minute', 0).set('seconds', 0).format("YYYY-MM-DDTHH:mm:ss");
    }
    else {
      this.selectedLocation = this.reportData[0].location;
      let time = this.reportData[0].reportTime.split(':', 2);
      this.reportTime = moment(this.reportData[0].reportTime, 'hh:mm a').format('YYYY-MM-DDTHH:mm:ss');
      this.selectedFrequency = this.reportData[0].reportFrequency == 'weekly' ? 'Weekly' : 'Daily';
      if (this.selectedFrequency == 'Weekly') {
        this.days.forEach((day) => {
          if (this.reportData[0].dayOfWeek == day.value)
            this.dayOfWeek = day.name;
        })
      }
      this.emails = this.reportData[0].emails;
    }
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
    this.selectedData('location');
    this.frequencyValue = this.selectedFrequency == 'Weekly' ? 'weekly' : 'daily';
    this.selectedData('dayofweek');
    const formData = new FormData();
    formData.append('id', this.id.toString());
    formData.append('LocationId', this.locId);
    formData.append('reportTime', moment(this.reportTime).format('hh:mm A'));
    formData.append('frequency', this.frequencyValue);
    formData.append('dayOfWeek', this.dayValue);
    formData.append('emails', this.emails);
    let url: string;
    if (this.reportType == 'future') url = `usage-and-booking/update-future-reports`;
    else url = `usage-and-booking/update-weekly-report`;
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
          this.toast.presentToast(error.error?.message);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server');
          break;
      }
    });
  }

  CreateReport() {
    this.selectedData('location');
    this.frequencyValue = this.selectedFrequency == 'Weekly' ? 'weekly' : 'daily';
    this.selectedData('dayofweek');
    const formData = new FormData();
    formData.append('LocationId', this.locId);
    formData.append('reportTime', moment(this.reportTime).format('hh:mm A'));
    formData.append('frequency', this.frequencyValue);
    formData.append('dayOfWeek', this.dayValue);
    formData.append('emails', this.emails);
    let url: string;
    if (this.reportType == 'future') url = `usage-and-booking/create-future-reports`;
    else url = `usage-and-booking/create-weekly-report`;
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
          this.toast.presentToast(error.error?.message);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server');
          break;
      }
    });
  }

  selectedData(val: string) {
    switch (val) {
      case 'location':
        this.locationList.forEach((location) => {
          if (location.locationName == this.selectedLocation) {
            this.locId = location.LocationId;
          }
        })
        break;
      case 'dayofweek':
        this.days.forEach((day) => {
          if (day.name == this.dayOfWeek) {
            this.dayValue = day.value;
          }
        })
        break;
    }

  }

}
