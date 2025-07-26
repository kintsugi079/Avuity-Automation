import { Injectable, Injector } from '@angular/core';
import { Observable, Subject, finalize, forkJoin, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { Area, AreaGroupVM } from '../area-groups.model';

@Injectable()
export class AreaGroupDetailBll extends BaseBll {

  location: string;

  building: string;

  floor: string;

  areas: Area[];

  selectedAreas: string[] = [];

  private id: string; // group id

  private assets: any = {};

  private allBuildings: any[];

  private allFloors: any[];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private areasSubject = new Subject<boolean>();
  public areas$ = this.areasSubject.asObservable();

  get locations(): any[] {
    return this.assets.locations;
  }

  get buildings(): any[] {
    return this.assets.buildings;
  }

  get floors(): any[] {
    return this.assets.floors;
  }

  constructor(injector: Injector) {
    super(injector);
  }

  init(group?: AreaGroupVM): void {
    const id = group?.id;
    this.id = id;
    this.location = group?.locationId;
    this.building = group?.buildingId;
    this.floor = group?.floorId;
    this.loadFloors();
    if (id) {
      this.loadAreas(this.floor, id);
    }
  }

  onLocationChanged(value: any): void {
    this.location = value;
    if (this.allBuildings && value) {
      this.assets.buildings = this.allBuildings.filter(
        (x: any) => x.LocationId == value
      );
    }
    if (this.building) {
      delete this.building;
    }
    if (this.floor) {
      delete this.floor;
    }
  }

  onBuildingChanged(value: any): void {
    this.building = value;
    if (this.allFloors && value) {
      this.assets.floors = this.allFloors.filter(
        (x: any) => x.BuildingId == value
      );
    }
    if (this.floor) {
      delete this.floor;
    }
  }

  onFloorChanged(value: any): void {
    this.floor = value;
    this.loadAreas(this.floor, this.id);
  }

  onWeekdaySelectionError(error: boolean): void {
    this.dateError = error;
  }

  private loadAreas(floor: string, id: string): void {
    this.loadingSubject.next(true);

    const batch: Observable<any>[] = [];
    batch.push(this.api.get(`area/get-areas-by-floor?FloorId=${floor}`));
    if (id) {
      batch.push(this.api.get(`area-group?id=${id}`));
    }

    this.addSubscription(forkJoin(batch)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (arr: any[]) => {
          if (this.isDestroyed) {
            return;
          }
          this.areas = arr[0]?.items || [];
          const ids = this.areas.map(x => x.AreaId);

          const items = arr[1]?.items || [];
          const areas = (items[0]?.areas || []) as Area[];
          const areaIds = areas.map(x => x.AreaId);
          this.selectedAreas = areaIds.filter(x => ids.includes(x));
          this.areasSubject.next(true)
        },
        error: this.errorFn
      }), 'areasSub');
  }

  private loadFloors(): void {
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get('floor')
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          const assets = { locations: [], buildings: [], floors: [] };
          assets.locations = items.map((x: any) => {
            return {
              LocationId: x.LocationId,
              locationName: x.locationName
            };
          });
          assets.buildings = items.map((x: any) => {
            return {
              LocationId: x.LocationId,
              BuildingId: x.BuildingId,
              buildingName: x.buildingName
            };
          });
          assets.floors = items.map((x: any) => {
            return {
              BuildingId: x.BuildingId,
              FloorId: x.FloorId,
              floorName: x.floorName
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
          }).sort((a, b) => a.locationName > b.locationName ? 1 : -1);

          assets.buildings = assets.buildings.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.buildings.findIndex((obj) => {
                return JSON.stringify(obj) === _thing;
              })
            );
          }).sort((a, b) => a.buildingName > b.buildingName ? 1 : -1);

          assets.floors = assets.floors.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.floors.findIndex((obj) => {
                return JSON.stringify(obj) === _thing;
              })
            );
          }).sort((a, b) => a.floorName > b.floorName ? 1 : -1);

          this.allBuildings = assets.buildings;
          this.allFloors = assets.floors;

          if (this.location) {
            assets.buildings = this.allBuildings.filter(x => {
              return x.LocationId == this.location;
            });
          }

          if (this.building) {
            assets.floors = this.allFloors.filter(x => {
              return x.BuildingId == this.building;
            });
          }

          this.assets = assets;
        },
        error: this.errorFn
      }), 'floorsSub');
  }

}
