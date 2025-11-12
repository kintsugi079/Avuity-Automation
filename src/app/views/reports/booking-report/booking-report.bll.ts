import { Injectable, Injector } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { finalize, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { BookingReport, BookngData } from './booking-report.model';

@Injectable()
export class BookingReportBll extends BaseBll {

  locations: any[] = [];

  buildings: any[] = [];

  isLoading: boolean;

  busy: boolean;

  assets: any[];

  location: string; // selection

  building: string; // selection

  private form: FormGroup;

  constructor(injector: Injector) {
    super(injector);
  }

  setForm(form: FormGroup): void {
    this.form = form;
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  onLocationChanged(value: any): void {
    this.location = value;
    if (this.assets) {
      const buildings = value ? this.assets.filter((x: any) => x.locationId == value) : [];
      this.buildings = [...new Map(buildings.map(item => [item['buildingName'], item])).values()];
    }
    if (this.form.pristine) {
      return;
    }
    this.getControl('buildingId').setValue(null);
  }

  onBuildingChanged(value: any): void {
    this.building = value;
  }

  loadAssets(): void {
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
            this.assets = res.data;
            this.locations = [...new Map(this.assets.map((x: any) => [x['locationName'], x])).values()];
            this.buildings = [...new Map(this.assets.map((x: any) => [x['buildingName'], x])).values()];
          },
          error: this.errorFn
        }), 'loadLocationsSub');
  }

  loadAreaUsageData(startDate: string, endDate: string, anonymous: boolean, onComplete: (data: BookngData[]) => void): void {
    this.busy = true;
    let url: string = `report-booking?startDate=${startDate}&endDate=${endDate}&LocationId=${this.location}`;
    if (this.building) {
      url += `&BuildingId=${this.building}`;
    }
    if (anonymous) {
      url += '&anonymous=1';
    }
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: (res: BookingReport) => {
          if (this.isDestroyed) {
            return;
          }
          let list: BookngData[];
          if (anonymous) {
            list = (res?.items || []).map((x: any) => {
              return {
                StartDate: x.StartTs,
                EndDate: x.EndTs,
                Location: x.locationName,
                Building: x.buildingName,
                Floor: x.floorName,
                Neighborhood: x.neighborhoodName,
                Area: x.areaName,
                AreaType: x.areaTypeName,
                CheckIn: x.checkIn
              };
            });
          } else {
            list = (res?.items || []).map((x: any) => {
              return {
                StartDate: x.StartTs,
                EndDate: x.EndTs,
                Location: x.locationName,
                Building: x.buildingName,
                Floor: x.floorName,
                Neighborhood: x.neighborhoodName,
                Area: x.areaName,
                AreaType: x.areaTypeName,
                Amenities: x.amenities,
                User: x.username,
                Name: x.name,
                DelegatedBy: x.delegates,
                CheckIn: x.checkIn
              };
            }).sort((a: any, b: any) => {
              const startA = new Date(a['StartDate']);
              const startB = new Date(b['StartDate']);
              if (this.moment(startA).toDate() > this.moment(startB).toDate()) return 1;
              if (this.moment(startA).toDate() < this.moment(startB).toDate()) return -1;
              if (a['Building'].localeCompare(b['Building']) === 1) return 1;
              if (a['Building'].localeCompare(b['Building']) === -1) return -1;
              if (a['Floor'].localeCompare(b['Floor']) === 1) return 1;
              if (a['Floor'].localeCompare(b['Floor']) === -1) return -1;
              if (a['Area'].localeCompare(b['Area']) === 1) return 1;
              if (a['Area'].localeCompare(b['Area']) === -1) return -1;
            });
          }
          if (onComplete) {
            onComplete(list);
          }
        },
        error: this.errorFn
      }));
  }

}
