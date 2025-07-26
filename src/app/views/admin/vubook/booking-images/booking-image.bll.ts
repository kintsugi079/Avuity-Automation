import { Injectable, Injector } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { copy } from '../../../../utils/copy';
import {
  BookingImageDetail,
  BookingImageDetailVM,
  cleanValue
} from './booking-images.model';

@Injectable()
export class BookingImageBll extends BaseBll {

  assets: any = {};

  location: string; // selection

  building: string; // selection

  floor: string; // selection

  area: string; // selection

  private config: BookingImageDetailVM;

  private allBuildings: any[];

  private allFloors: any[];

  private form: FormGroup;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private configSubject = new Subject<BookingImageDetailVM>();
  public config$ = this.configSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  setForm(form: FormGroup): void {
    this.form = form;
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  setConfig(config: BookingImageDetailVM): void {
    this.config = config;
  }

  updateDetail(loadAreas?: boolean): void {
    if (!this.config) {
      return;
    }
    this.location = this.config.locationId;
    this.building = this.config.buildingId;
    this.floor = this.config.floorId;
    if (loadAreas) {
      this.loadAreas();
    }
  }

  setAssets(assets: any): void {
    const all = copy(assets);
    this.assets.locations = all.locations;
    this.allBuildings = all.buildings;
    this.allFloors = all.floors;
  }

  onLocationChanged(value: any): void {
    this.location = value;
    if (this.allBuildings) {
      this.assets.buildings = value ?
        this.allBuildings.filter((x: any) => x.locationId == value) : [];
    }
    if (this.form.pristine) {
      return;
    }
    this.getControl('buildingId').setValue(null);
  }

  onBuildingChanged(value: any): void {
    this.building = value;
    if (this.allFloors) {
      this.assets.floors = value ? this.allFloors.filter((x: any) => x.buildingId == value)
        : this.location ? this.allFloors.filter((x: any) => x.locationId == this.location) : [];
    }
    if (this.form.pristine) {
      return;
    }
    this.getControl('floorId').setValue(null);
  }

  onFloorChanged(value: any): void {
    this.floor = value;
    if (this.form.pristine) {
      return;
    }
    this.getControl('areaId').setValue(null);
    this.assets.areas = [];
    this.loadAreas();
  }

  loadAreas(): void {
    if (!this.floor) {
      return;
    }
    this.loadingSubject.next(true);
    const url: string = `area?floors=${this.floor}`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          this.assets.areas = items;
        },
        error: this.errorFn
      }), 'areasSub');
  }

  loadDetail(config: BookingImageDetailVM = this.config): void {
    this.loadingSubject.next(true);
    let url: string = 'vubook/booking-image';
    url = `${url}?LocationId=${config?.locationId || ''}`;
    url = `${url}&BuildingId=${config?.buildingId || ''}`;
    url = `${url}&FloorId=${config?.floorId || ''}`;
    url = `${url}&AreaId=${config?.areaId || ''}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items = res?.items || [];
            if (!items.length) {
              return;
            }
            const images: BookingImageDetailVM[] = items.map((x: BookingImageDetail) => {
              return {
                locationId: cleanValue(x.LocationId),
                buildingId: cleanValue(x.BuildingId),
                floorId: cleanValue(x.FloorId),
                areaId: cleanValue(x.AreaId),
                location: x.locationName,
                building: x.buildingName,
                floor: x.floorName,
                area: x.areaName,
                bgImage: x.BgImage,
                logoImage: x.LogoImage
              }
            });
            const image = images[0];
            this.config = image;
            this.updateDetail();
            this.configSubject.next(image);
          },
          error: this.errorFn
        }), 'configDetailSub');
  }

}
