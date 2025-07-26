import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { BookingImage, BookingImageVM, cleanValue } from './booking-images.model';

@Injectable()
export class BookingImagesBll extends BaseBll {

  configs: BookingImageVM[]; // all data

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private configsSubject = new Subject<boolean>();
  public configs$ = this.configsSubject.asObservable();

  private assetsSubject = new BehaviorSubject<any>([]);
  public assets$ = this.assetsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadConfigs(): void {
    this.loadingSubject.next(true);
    const url: string = 'vubook/booking-images';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.configs = data.map((x: BookingImage) => {
            return {
              locationId: cleanValue(x.LocationId),
              buildingId: cleanValue(x.BuildingId),
              floorId: cleanValue(x.FloorId),
              areaId: cleanValue(x.AreaId),
              location: x.locationName,
              building: x.buildingName,
              floor: x.floorName,
              area: x.areaName
            };
          }).sort((a: BookingImageVM, b: BookingImageVM) => {
            const x: string = a.location || '';
            const y: string = b.location || '';
            return x.localeCompare(y);
          });
          this.configsSubject.next(true);
        },
        error: this.errorFn
      }), 'bookingImagesSub');
  }

  deleteConfig(config: BookingImageVM, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'vubook/delete-booking-image';
    const formData = new FormData();
    formData.append('LocationId', config.locationId || '');
    formData.append('BuildingId', config.buildingId || '');
    formData.append('FloorId', config.floorId || '');
    formData.append('AreaId', config.areaId || '');
    this.addSubscription(this.api.post(url, formData)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          if (onDelete) {
            onDelete();
          }
        },
        error: this.errorFn
      }), 'deleteConfigSub');
  }

  loadAssets(): void {
    const url: string = 'assets/get-assets?include_all_locations=1';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.data || [];
          const assets = { locations: [], buildings: [], floors: [] };
          assets.locations = items.map((x: any) => {
            return {
              locationId: x.locationId,
              locationName: x.locationName
            };
          });
          assets.buildings = items.map((x: any) => {
            return {
              locationId: x.locationId,
              buildingId: x.buildingId,
              buildingName: x.buildingName
            };
          });
          assets.floors = items.map((x: any) => {
            return {
              locationId: x.locationId,
              buildingId: x.buildingId,
              floorId: x.floorId,
              floorName: x.floorName
            };
          });

          // Filter assets to get unique obj
          assets.locations = assets.locations.filter((thing: any, index: number) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.locations.findIndex((x: any) => {
                return JSON.stringify(x) === _thing;
              })
            );
          });

          assets.buildings = assets.buildings.filter((thing: any, index: number) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.buildings.findIndex((x: any) => {
                return JSON.stringify(x) === _thing;
              })
            );
          });

          assets.floors = assets.floors.filter((thing: any, index: number) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.floors.findIndex((x: any) => {
                return JSON.stringify(x) === _thing;
              })
            );
          });

          assets.locations = assets.locations.sort(
            (a: any, b: any) => (a.locationName || '').localeCompare(b.locationName)
          );
          assets.buildings = assets.buildings.sort(
            (a: any, b: any) => (a.buildingName || '').localeCompare(b.buildingName)
          );
          assets.floors = assets.floors.sort(
            (a: any, b: any) => (a.floorName || '').localeCompare(b.floorName)
          );
          this.assetsSubject.next(assets);
        },
        error: this.errorFn
      }), 'assetsSub');
  }

}
