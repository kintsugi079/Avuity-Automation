import { Injectable, Injector } from '@angular/core';
import { finalize, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';

interface data {
  locationId: string;
  locationName: string;
  buildingId: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  floorCapacity: string;
  floorLevel: string;
  neighborhoods: string;
  advanceBookingDays: string;
  bookingLength: string;
}

@Injectable()
export class BookingReportBll extends BaseBll {

  locationList: any[] = [];

  buildingList: any[] = [];

  isLoading: boolean = false;

  assets: any;

  constructor(injector: Injector) {
    super(injector);
  }

  loadLocationList(): void {
    this.isLoading = true;
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=0&with_line_counter_sensor=0&only_xovis_sensor=0';
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.isLoading = false))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            try {
              let data: data[] = [];
              for (let [_i, b] of res.data.entries()) {
                data.push(b);
              }
              this.assets = data;
              this.buildingList = [...new Map(this.assets.map(item => [item['buildingName'], item])).values()]
              this.locationList = [...new Map(this.assets.map(item => [item['locationName'], item])).values()]
            } catch (e) {
              console.error(e);
            }
          },
          error: this.errorFn
        }), 'loadLocationsSub');
  }

}
