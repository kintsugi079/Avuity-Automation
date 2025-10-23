import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule, ModalController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { take } from 'rxjs';
import { BaseMoment } from '../../../commons/base.moment';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';
import { UsageBookingService } from '../../../services/usage-booking/usage-booking.service';
import { validateEmail } from '../../../utils/forms';

@Component({
  standalone: true,
  selector: 'app-create-edit',
  templateUrl: './create-edit.page.html',
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatTooltipModule,
    TranslateModule
  ]
})
export class CreateEditPage extends BaseMoment implements OnInit {

  @Input() actionType: string;

  @Input() loading: boolean;

  @Input() reportData: any;

  @Input() id: number;

  @Input() reportType: string;

  location: string;

  locationList: any;

  selectedLocation: string;

  locId: string;

  toggle: boolean = false;

  booking: number = 0;

  reportTime: string;

  emails: string;

  get canSave(): boolean {
    return !!this.selectedLocation && !!this.emails.length;
  }

  get errorEmail(): string | undefined {
    const emails = (this.emails || '').trim();
    if (!emails) {
      return '* Required';
    }
    const arr = emails.split(',');
    if (arr.some((x: string) => !validateEmail(x.trim()))) {
      return 'Invalid input';
    }
    return undefined;
  }

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private modalController: ModalController,
    private usageBooking: UsageBookingService
  ) {
    super();
  }

  ngOnInit(): void {
    this.locationList = this.usageBooking.locationList;
    if (this.actionType == 'Create') {
      this.selectedLocation = null;
      this.reportTime = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format('YYYY-MM-DDTHH:mm:ss');
    } else {
      this.selectedLocation = this.reportData[0].location;
      this.reportTime = this.moment(this.reportData[0].reportTime, 'hh:mm a').format('YYYY-MM-DDTHH:mm:ss');
      this.toggle = this.reportData[0].booking == 1 ? true : false;
      this.emails = this.reportData[0].emails;
    }
    if (this.reportType == 'booking') {
      this.toggle = true;
      this.booking = 1;
    }
  }

  toggleChange(): void {
    this.booking = this.toggle ? 1 : 0;
  }

  closeModal(): void {
    this.modalController.dismiss({
      reportCreated: false,
      modalClosed: true
    });
  }

  updateReport(): void {
    this.selectLocationId();
    this.booking = this.toggle ? 1 : 0;
    const formData = new FormData();
    formData.append('id', this.id.toString());
    formData.append('LocationId', this.locId);
    formData.append('reportTime', this.moment(this.reportTime).format('hh:mm A'));
    formData.append('booking', this.booking.toString());
    formData.append('emails', this.emails);
    if (this.reportType == 'booking') {
      formData.append('type', 'BOOKING');
    }
    const url: string = 'usage-and-booking/update-daily-reports';
    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      if (res.message == 'Success') {
        this.modalController.dismiss({ reportCreated: true, modalClosed: false });
      } else {
        this.modalController.dismiss({ reportCreated: false, modalClosed: false });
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

  createReport(): void {
    this.selectLocationId();
    this.booking = this.toggle ? 1 : 0;
    const formData = new FormData();
    formData.append('LocationId', this.locId);
    formData.append('reportTime', this.moment(this.reportTime).format('hh:mm A'));
    formData.append('booking', this.booking.toString());
    formData.append('emails', this.emails);
    if (this.reportType == 'booking') {
      formData.append('type', 'BOOKING');
    }
    const url: string = 'usage-and-booking/create-daily-reports';
    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      if (res.message == 'Success') {
        this.modalController.dismiss({ reportCreated: true, modalClosed: false });
      } else {
        this.modalController.dismiss({ reportCreated: false, modalClosed: false });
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

  selectLocationId(): void {
    this.locationList.forEach((x: any) => {
      if (x.locationName == this.selectedLocation) {
        this.locId = x.LocationId;
      }
    });
  }

}
