import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseReportBll } from '../../reports/base.report.bll';
import { DownSensorArea, sensorAssets } from './down-sensor-areas.model';

@Injectable()
export class DownSensorAreasBll extends BaseReportBll {

  location: string;

  building: string;

  floor: string;

  assets: any;

  private allBuildings: any[];

  private allFloors: any[];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private busySubject = new Subject<boolean>();
  public busy$ = this.busySubject.asObservable();

  private sensorsSubject = new Subject<DownSensorArea[]>();
  public sensors$ = this.sensorsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadSensorAssets(): void {
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0';
    this.addSubscription(this.api.get(url)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: (res: sensorAssets) => {
          if (this.isDestroyed) {
            return;
          }
          const assets = { locations: [], buildings: [], floors: [] };
          assets.locations = res.data.map((obj) => {
            return {
              locationId: obj.locationId,
              locationName: obj.locationName,
            };
          });
          assets.buildings = res.data.map((obj) => {
            return {
              locationId: obj.locationId,
              buildingId: obj.buildingId,
              buildingName: obj.buildingName,
            };
          });
          assets.floors = res.data.map((obj) => {
            return {
              buildingId: obj.buildingId,
              floorId: obj.floorId,
              floorName: obj.floorName,
            };
          });

          // filter assets to get unique obj
          assets.locations = assets.locations.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.locations.findIndex((obj) => {
                return JSON.stringify(obj) === _thing;
              })
            );
          });

          assets.buildings = assets.buildings.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.buildings.findIndex((obj) => {
                return JSON.stringify(obj) === _thing;
              })
            );
          });

          assets.floors = assets.floors.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.floors.findIndex((obj) => {
                return JSON.stringify(obj) === _thing;
              })
            );
          });

          this.allBuildings = assets.buildings;
          this.allFloors = assets.floors;

          if (this.location) {
            assets.buildings = assets.buildings.filter((x: any) => x.locationId == this.location);
          }

          this.assets = assets;

          this.restoreLocation();
        },
        error: this.errorFn
      }), 'assetsSub');
  }

  private restoreLocation(): void {
    this.storage.getReportsData().then((data: any) => {
      if (data) {
        const loc = data.location;
        if (loc && this.assets?.locations?.length) {
          const storageLocation = this.assets.locations.find((x: any) => x.locationId == loc.locationId);
          if (storageLocation) {
            this.location = storageLocation.locationId;
          }
        }
      }
      const to = setTimeout(() => {
        if (this.isDestroyed) {
          return;
        }
        this.loadDownSensorAreas();
        this.loadingSubject.next(false);
        clearTimeout(to);
      }, 100);
    });
  }

  loadDownSensorAreas(): void {
    this.busySubject.next(true);
    let url: string = 'assets/get-downsensors-area';
    if (this.location) {
      url = `${url}?LocationId=${this.location}`;
    }
    if (this.building) {
      url = `${url}&BuildingId=${this.building}`;
    }
    if (this.floor) {
      url = `${url}&FloorId=${this.floor}`;
    }
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.busySubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.sensorsSubject.next(data);
        },
        error: this.errorFn
      }), 'downsensorsSub');
  }

  onLocationChanged(): void {
    let reset = true;
    if (this.allBuildings && this.location) {
      this.assets.buildings = this.allBuildings.filter(
        (x: any) => x.locationId == this.location
      );
      if (this.assets.buildings.length == 1) {
        reset = false;
        this.building = this.assets.buildings[0].buildingId;
      }
    }
    if (this.building && reset) {
      this.building = null;
    }
    if (this.floor && reset) {
      this.floor = null;
    }
  }

  onBuildingChanged(): void {
    let reset = true;
    if (this.allFloors && this.building) {
      this.assets.floors = this.allFloors.filter(
        (x: any) => x.buildingId == this.building
      );
      if (this.assets.floors?.length == 1) {
        reset = false;
        this.floor = this.assets.floors[0].floorId;
      }
    }
    if (this.floor && reset) {
      this.floor = null;
    }
  }

  onSearch(): void {
    this.loadDownSensorAreas();
  }

  onClearAll(): void {
    delete this.location;
    delete this.building;
    delete this.floor;
  }

}
