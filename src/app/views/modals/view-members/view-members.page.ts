import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { IonicModule, ModalController, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { BaseMoment } from '../../../commons/base.moment';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';

@Component({
  standalone: true,
  selector: 'app-view-members',
  templateUrl: './view-members.page.html',
  styleUrls: ['./view-members.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    TranslateModule
  ]
})
export class ViewMembersPage extends BaseMoment {

  @Input() feedGroupMembers: any;

  isMobileDevice: boolean;

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(
    private nav: NavController,
    private device: DeviceService,
    private storage: StorageService,
    private modalController: ModalController
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  navigateToMap(booking: any): void {
    this.modalController.dismiss();
    if (this.isMobileDevice)
      this.nav.navigateForward('tabs/map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.AreaId ? this.moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date,
            userId: booking.UserId,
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
            startTime: booking.AreaId ? this.moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.AreaId ? this.moment(booking.EndTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromCommunity: booking.AreaId ? true : false,
            isFromCommunityGA: booking.AreaId ? false : true
          }
        });
  }

  closeModal(): void {
    this.modalController.dismiss();
  }

}
