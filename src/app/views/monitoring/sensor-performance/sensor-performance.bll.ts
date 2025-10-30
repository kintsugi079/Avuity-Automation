import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseReportBll } from '../../reports/base.report.bll';
import { QueryParams, SensorPerformanceResponse, sensorAssets } from './sensor-performance.model';

@Injectable()
export class SensorPerformanceBll extends BaseReportBll {

  location: string;

  building: string;

  selectedFloors: string[] = [];

  assets: any;

  startTime: string;

  endTime: string;

  private allBuildings: any[];

  private allFloors: any[];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private busySubject = new Subject<boolean>();
  public busy$ = this.busySubject.asObservable();

  private sensorsSubject = new Subject<SensorPerformanceResponse>();
  public sensors$ = this.sensorsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadSensorAssets(): void {
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=0&with_line_counter_sensor=0&only_xovis_sensor=0';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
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
      if (!data) {
        return;
      }
      const location = data.location;
      if (!location || !this.assets?.locations?.length) {
        return;
      }
      const found = this.assets.locations.find((x: any) => x.locationId == location.locationId);
      if (!found) {
        return;
      }
      this.location = found.locationId;
    });
  }

  loadSensorPerformance(params: QueryParams): void {
    this.busySubject.next(true);
    const startDate = this.moment(this.dateRange.from).format('YYYY-MM-DD');
    const endDate = this.moment(this.dateRange.to).format('YYYY-MM-DD');
    let url: string = `sensor-performance-report?BuildingId=${this.building}`;
    url = `${url}&startDate=${startDate}&endDate=${endDate}`;
    if (this.startTime) {
      url = `${url}&startTime=${encodeURIComponent(this.startTime)}`;
    }
    if (this.endTime) {
      url = `${url}&endTime=${encodeURIComponent(this.endTime)}`;
    }

    if (this.selectedFloors?.length) {
      url = `${url}&FloorIds[]=${this.selectedFloors.join('&FloorIds[]=')}`;
    }

    url = this.appendFilters(url, params);
    const isExport = params.is_export == 1;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.busySubject.next(false)))
      .subscribe({
        next: (response: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.sensorsSubject.next({ response, isExport });
        },
        error: this.errorFn
      }), 'sensorsSub');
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
    if (this.selectedFloors?.length && reset) {
      this.selectedFloors = [];
    }
  }

  onBuildingChanged(): void {
    if (this.allFloors && this.building) {
      const floors = this.allFloors.filter((x: any) => x.buildingId == this.building);
      this.assets.floors = floors;
      this.selectedFloors = floors.map((x: any) => x.floorId);
    } else if (!this.building) {
      this.selectedFloors = [];
    }
  }

  onSearch(): void {
    this.storage.saveReportsData({ location: { locationId: this.location } });
  }

  clearAll(): void {
    this.initDates();
    delete this.location;
    delete this.building;
    this.selectedFloors = [];
  }
}
