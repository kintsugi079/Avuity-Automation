import { Injectable, Injector } from '@angular/core';
import { NavController } from '@ionic/angular';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from 'src/app/commons/base.bll';
import { DeviceService } from '../../../services/device/device.service';

@Injectable()
export class AlertPageBll extends BaseBll {

  isMobileDevice: boolean;

  alerts: any[] = [];

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  constructor(
    injector: Injector,
    private nav: NavController,
    private device: DeviceService
  ) {
    super(injector);
    this.isMobileDevice = this.device.isMobile();
  }

  loadCommunityAlerts(): void {
    this.loadingSubject.next(true);
    const url: string = 'community/alerts';
    this.api.post(url, null)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe((res: any) => {
        this.alerts = res?.alerts || [];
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

  async followRequest(requestType, userId, i) {
    const formData = new FormData();
    formData.append('UserId', userId);
    const url: string = `user/follow-request?action=${requestType}`;
    this.api.post(url, formData)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (res.statusCode == 200) {
          if (requestType === 'reject') {
            this.alerts.splice(i, 1);
          }
          if (requestType === 'accept') {
            const firstName = this.alerts[i].firstName;
            const lastName = this.alerts[i].lastName;
            const picture = this.alerts[i].picture;
            const userId = this.alerts[i].UserId;
            this.alerts.splice(i, 1);
            this.alerts.splice(i, 0, {
              type: 'accepted',
              UserId: userId,
              firstName: firstName,
              lastName: lastName,
              picture: picture
            });
          }
        }
      });
  }

  navigateToMap(group: any): void {
    if (this.isMobileDevice)
      this.nav.navigateForward('tabs/map',
        {
          state: {
            floorId: group.FloorId,
            date: group.date,
            groupId: group.GroupId,
            fromCommunityGA: true
          }
        });
    else
      this.nav.navigateRoot('map',
        {
          state: {
            floorId: group.FloorId,
            date: group.date,
            groupId: group.GroupId,
            fromCommunity: true
          }
        });
  }

}
