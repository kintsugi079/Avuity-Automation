import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { ReportFrequency, WebhookType, WebhookVM } from '../webhooks.model';

@Injectable()
export class WebhookDetailBll extends BaseBll {

  readonly typeOptions: any[] = [
    { label: 'Real-Time', value: WebhookType.RealTime },
    { label: 'Historical', value: WebhookType.Historical }
  ];

  readonly frequencies: any[] = [
    { label: 'Daily', value: ReportFrequency.Daily },
    { label: 'Weekly', value: ReportFrequency.Weekly }
  ];

  readonly daysOfWeek: any[] = [
    { label: 'Monday', value: 'mon' },
    { label: 'Tuesday', value: 'tue' },
    { label: 'Wednesday', value: 'wed' },
    { label: 'Thursday', value: 'thu' },
    { label: 'Friday', value: 'fri' }
  ];

  readonly groups: any[] = [
    { label: 'Area', value: 'AREA' },
    { label: 'Floor', value: 'FLOOR' }
  ];

  location: string;

  building: string;

  groupBy: string;

  private assets: any = {};

  private allBuildings: any[];

  private allFloors: any[];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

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

  init(config?: WebhookVM): void {
    this.location = config?.locationId;
    this.building = config?.buildingId;
    this.loadFloors();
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
  }

  onBuildingChanged(value: any): void {
    this.building = value;
    if (this.allFloors && value) {
      this.assets.floors = this.allFloors.filter(
        (x: any) => x.BuildingId == value
      );
    }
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
