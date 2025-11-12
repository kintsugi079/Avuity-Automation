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
import { frequencyData } from '../../reports/future-booking/future-booking.model';

@Component({
  standalone: true,
  selector: 'app-create-edit-future-automated',
  templateUrl: './create-edit-future-automated.page.html',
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
export class CreateEditFAPage extends BaseMoment implements OnInit {

  @Input() actionType: string;

  @Input() loading: boolean;

  @Input() reportData: any;

  @Input() days: any;

  @Input() id: number;

  @Input() reportType: string;

  location: string;

  locationList: any;

  selectedLocation: string;

  selectedFrequency: string;

  dayOfWeek: string;

  frequency: frequencyData[] = [
    { name: 'Weekly', value: 'weekly' },
    { name: 'Daily', value: 'daily' }
  ];

  locId: string;

  frequencyValue: string;

  dayValue: string;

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

  async ngOnInit(): Promise<void> {
    this.locationList = this.usageBooking.locationList;
    if (this.actionType === 'Create') {
      this.selectedLocation = null;
      this.selectedFrequency = 'Weekly';
      this.reportTime = this.moment().set('hour', 8).set('minute', 0).set('seconds', 0).format("YYYY-MM-DDTHH:mm:ss");
    } else {
      this.selectedLocation = this.reportData[0].location;
      this.reportTime = this.moment(this.reportData[0].reportTime, 'hh:mm a').format('YYYY-MM-DDTHH:mm:ss');
      this.selectedFrequency = this.reportData[0].reportFrequency == 'weekly' ? 'Weekly' : 'Daily';
      if (this.selectedFrequency == 'Weekly') {
        this.days.forEach((day: any) => {
          if (this.reportData[0].dayOfWeek == day.value)
            this.dayOfWeek = day.name;
        })
      }
      this.emails = this.reportData[0].emails;
    }
  }

  toggleChange() {
    this.booking = this.toggle ? 1 : 0;
  }

  closeModal() {
    this.modalController.dismiss({
      reportCreated: false,
      modalClosed: true
    });
  }

  updateReport(): void {
    this.selectedData('location');
    this.frequencyValue = this.selectedFrequency == 'Weekly' ? 'weekly' : 'daily';
    this.selectedData('dayofweek');
    const formData = new FormData();
    formData.append('id', this.id.toString());
    formData.append('LocationId', this.locId);
    formData.append('reportTime', this.moment(this.reportTime).format('hh:mm A'));
    formData.append('frequency', this.frequencyValue);
    formData.append('dayOfWeek', this.dayValue);
    formData.append('emails', this.emails);
    let url: string;
    if (this.reportType == 'future') {
      url = 'usage-and-booking/update-future-reports';
    } else {
      url = 'usage-and-booking/update-weekly-report';
    }
    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      if (res.message == 'Success') {
        this.modalController.dismiss({ reportCreated: true, modalClosed: false });
      }
      else {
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
    this.selectedData('location');
    this.frequencyValue = this.selectedFrequency == 'Weekly' ? 'weekly' : 'daily';
    this.selectedData('dayofweek');
    const formData = new FormData();
    formData.append('LocationId', this.locId);
    formData.append('reportTime', this.moment(this.reportTime).format('hh:mm A'));
    formData.append('frequency', this.frequencyValue);
    formData.append('dayOfWeek', this.dayValue);
    formData.append('emails', this.emails);
    let url: string;
    if (this.reportType == 'future') {
      url = 'usage-and-booking/create-future-reports';
    } else {
      url = 'usage-and-booking/create-weekly-report';
    }
    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      if (res.message == 'Success') {
        this.modalController.dismiss({ reportCreated: true, modalClosed: false });
      }
      else {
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

  selectedData(val: string): void {
    switch (val) {
      case 'location':
        this.locationList.forEach((x) => {
          if (x.locationName == this.selectedLocation) {
            this.locId = x.LocationId;
          }
        })
        break;
      case 'dayofweek':
        this.days.forEach((day: any) => {
          if (day.name == this.dayOfWeek) {
            this.dayValue = day.value;
          }
        });
        break;
    }
  }

}
