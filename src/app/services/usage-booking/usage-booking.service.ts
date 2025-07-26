import { Injectable } from '@angular/core';
import { take } from 'rxjs';
import { ApiService } from '../api/api.service';
import { AssetsService } from '../assets/assets.service';
import { ToastService } from '../toast/toast.service';

@Injectable({
  providedIn: 'root'
})
export class UsageBookingService {

  locationList: any[] = [];

  constructor(
    private api: ApiService,
    private toast: ToastService,
    private assetsService: AssetsService
  ) { }

  public getLocationList() {
    let url: string = `assets/get-assets-with-sensors?include_all_locations=0&with_line_counter_sensor=0&only_xovis_sensor=0`;
    this.api.get(url).pipe(take(1)).subscribe((res: any) => {
      this.locationList = this.assetsService.getLocations(res);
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

}
