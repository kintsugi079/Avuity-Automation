import { Component, Input } from '@angular/core';
import { ModalController, NavController } from '@ionic/angular';
import moment from 'moment-timezone';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';

@Component({
  standalone: false,
  selector: 'app-view-members',
  templateUrl: './view-members.page.html',
  styleUrls: ['./view-members.page.scss']
})
export class ViewMembersPage {

  @Input() feedGroupMembers: any;

  isMobileDevice: boolean;

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(
    private storage: StorageService,
    private modalController: ModalController,
    private device: DeviceService,
    private nav: NavController
  ) {
    this.isMobileDevice = this.device.isMobile();
  }

  navigateToMap(booking: any): void {
    this.modalController.dismiss();
    if (this.isMobileDevice)
      this.nav.navigateForward('tabs/map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.AreaId ? moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date,
            userId: booking.UserId,
            startTime: booking.AreaId ? moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.AreaId ? moment(booking.EndTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromCommunity: booking.AreaId ? true : false,
            isFromCommunityGA: booking.AreaId ? false : true,
          }
        });
    else
      this.nav.navigateForward('map',
        {
          state: {
            floorId: booking.FloorId,
            date: booking.AreaId ? moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DD') : booking.date,
            userId: booking.UserId,
            startTime: booking.AreaId ? moment(booking.StartTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            endTime: booking.AreaId ? moment(booking.EndTs).utc().tz(booking.timeZone).format('YYYY-MM-DDTHH:mm:ss') : null,
            fromCommunity: booking.AreaId ? true : false,
            isFromCommunityGA: booking.AreaId ? false : true
          }
        });
  }

  closeModal(): void {
    this.modalController.dismiss();
  }

}
