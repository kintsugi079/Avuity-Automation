import { Injectable } from '@angular/core';
import { NavController } from '@ionic/angular';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { DeviceService } from '../../../services/device/device.service';
import { ToastService } from '../../../services/toast/toast.service';

@Injectable()
export class AlertBll {

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  alerts: any = [];

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private nav: NavController,
    private device: DeviceService
  ) { }

  async getCommunityAlerts() {
    this.isLoading.next(true);

    let url: string = `community/alerts`;
    this.api.post(url, null).pipe(take(1)).subscribe((res: any) => {
      this.alerts = res.alerts;
      this.isLoading.next(false);
    }, (error) => {
      switch (error.error?.statusCode) {
        case 400:
          this.toast.presentToast(error.error?.message, 2000);
          this.isLoading.next(false);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
          this.isLoading.next(false);
          break;
      }
    });
  }

  async followRequest(requestType, userId, i) {
    const formData = new FormData();
    formData.append('UserId', userId);

    let url: string = `user/follow-request?action=${requestType}`;

    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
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
  navigateToMap(group) {
    if (this.device.isMobile())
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

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

}
