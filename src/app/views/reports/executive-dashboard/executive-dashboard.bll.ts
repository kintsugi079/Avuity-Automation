import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { copy } from '../../../utils/copy';
import { BaseReportBll } from '../base.report.bll';
import {
  AreaCategory,
  AreaType,
  AreaTypeInner,
  GroupBy,
  sensorAssets
} from './executive-dashboard.model';

@Injectable()
export class ExecutiveDashboardBll extends BaseReportBll {

  location: string;

  assets: any;

  selectedBuildings: any[] = [];

  selectedFloors: any[] = [];

  selecteNeighborhoods: string[] = [];

  selectedCategories: string[] = [];

  selectedAreaTypes: string[] = [];

  allowedAreaTypes: AreaType[];

  allNeighborhoods: any[];

  showChartData: boolean;

  allCategories: AreaCategory[];

  groupBy: GroupBy = GroupBy.AreaCategory;

  chartData: any;

  private allBuildings: any[];

  private allFloors: any[];

  private selectedBuildingObj: any;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private responseLoadingSubject = new Subject<boolean>();
  public isResponseLoading$ = this.responseLoadingSubject.asObservable();

  get isNotAllNeiborhoodSelected(): boolean {
    const len1 = this.selecteNeighborhoods?.length || 0;
    const len2 = this.allNeighborhoods?.length || 0;
    return len1 > 0 && len1 < len2;
  }

  get isGroupByArea(): boolean {
    return this.groupBy == GroupBy.AreaCategory;
  }

  get isGroupByNeiborhood(): boolean {
    return this.groupBy == GroupBy.Neighborhood;
  }

  get canSearch(): boolean {
    return !!this.location
      && this.weekdays.length > 0
      && this.selectedFloors.length > 0
      && !!this.allCategories
      && this.selectedAreaTypes.length > 0
      && !this.dateError
      && !this.timeError;
  }

  constructor(injector: Injector) {
    super(injector);
  }

  onSearch(): void {

    this.loadReportData();

    this.selectedBuildingObj = this.assets.buildings.filter(
      (x: any) => x.buildingId == this.selectedBuildings[0]
    );

    this.storage.saveReportsWeekdays(this.weekdays);

    this.storage.saveReportsData({
      location: { locationId: this.location },
      building: this.selectedBuildingObj
    });
  }

  private loadReportData(): void {

    // snapshot global variables to avoid changes during loading
    const groupBy = this.groupBy;

    const allCategories = copy(this.allCategories);
    const allNeighborhoods = copy(this.allNeighborhoods);

    this.showChartData = false;
    this.responseLoadingSubject.next(true);

    const startDate = this.moment(this.dateRange.from).format('YYYY-MM-DD');
    const endDate = this.moment(this.dateRange.to).format('YYYY-MM-DD');
    const startTime = this.moment(this.startTime, 'hh:mm a').format('hh:mm a');
    const endTime = this.moment(this.endTime, 'hh:mm a').format('hh:mm a');

    let url: string = `report-executive-dashboard?wds=${this.weekdays}`;
    url = `${url}&startDate=${startDate}&endDate=${endDate}`;
    url = `${url}&startTime=${startTime}&endTime=${endTime}`;
    url = `${url}&fls=${this.selectedFloors}&groupBy=${groupBy}`;
    if (this.isNotAllNeiborhoodSelected) {
      url = `${url}&nbhs=${this.selecteNeighborhoods}`;
    }
    if (this.selectedCategories.length) {
      url = `${url}&acs=${this.selectedCategories}`;
    }
    if (this.selectedAreaTypes.length) {
      url = `${url}&ats=${this.selectedAreaTypes}`;
    }

    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.responseLoadingSubject.next(false)))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }

        const categories: string[] = [];
        const avgUtilization: number[] = [];
        const peakUtilization: number[] = [];
        const avgPeople: number[] = [];

        const items = res?.items || [];
        const length = items.length;

        if (groupBy == GroupBy.AreaCategory) {
          for (let i = 0; i < length; i++) {
            const item = items[i];
            if (!item.AreaCategoryId) {
              continue;
            }
            const found = allCategories.find((x: AreaCategory) => x.AreaCategoryId == item.AreaCategoryId);
            if (!found) {
              continue;
            }
            categories.push(found.categoryName);
            avgUtilization.push(Math.round(item.avgUtilization));
            peakUtilization.push(Math.round(item.peakUtilization));
            avgPeople.push(Math.round(item.avgPeople));
          }
        } else {
          for (let i = 0; i < length; i++) {
            const item = items[i];
            if (!item.NeighborhoodId) {
              continue;
            }
            const found = allNeighborhoods.find((x: any) => x.NeighborhoodId == item.NeighborhoodId);
            if (!found) {
              continue;
            }
            categories.push(found.name);
            avgUtilization.push(Math.round(item.avgUtilization));
            peakUtilization.push(Math.round(item.peakUtilization));
            avgPeople.push(Math.round(item.avgPeople));
          }
        }
        this.showChartData = true;
        this.chartData = { avgUtilization, peakUtilization, avgPeople, categories };
      }), 'reportSub');
  }

  loadSensorAssets(): void {
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0';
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
            assets.buildings = assets.buildings.filter((building) => {
              return building.locationId == this.location;
            });
          }

          this.assets = assets;

          if (this.assets.floors) {
            this.restoreLocation();
          }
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
    });
  }

  onLocationChanged(): void {
    if (this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter(
        (val: any) => val.locationId == this.location
      );
      this.selectedBuildings = this.assets.buildings.map((x: any) => x.buildingId);
    }
  }

  onBuildingsChanged(): void {
    if (this.selectedBuildings && this.assets?.buildings) {
      this.selectedBuildingObj = this.assets.buildings.find((x: any) => x.buildingId === this.selectedBuildings[0]);
      const floors = this.allFloors.filter((x: any) => this.selectedBuildings.includes(x.buildingId));
      this.selectedFloors = floors.map((x: any) => x.floorId);
      this.assets.floors = floors;
    }
  }

  onFloorsSelected(): void {
    if (!this.selectedFloors.length) {
      this.allCategories = [];
      this.selectedCategories = [];
      this.allowedAreaTypes = [];
      this.selectedAreaTypes = [];
      this.allNeighborhoods = [];
      this.selecteNeighborhoods = [];
      return;
    }
    this.loadNeiborhoods();
  }

  onNeighborhoodsChanged(): void {
    this.loadAreaCategories();
  }

  onCategoriesChanged(): void {
    if (this.selectedCategories) {
      const areaTypes: AreaType[] = [];
      const areaCategories = this.allCategories.filter(x => this.selectedCategories.includes(x.AreaCategoryId));
      areaCategories.forEach((x: AreaCategory) => {
        const array = (x.areaTypes || []).map((a: AreaTypeInner) => {
          return { AreaTypeId: a.id, AreaTypeName: a.name };
        });
        areaTypes.push(...array);
      });
      this.allowedAreaTypes = areaTypes;
      this.selectedAreaTypes = this.allowedAreaTypes.map((x: any) => x.AreaTypeId);
    }
  }

  private loadNeiborhoods(): void {
    this.loadingSubject.next(true);
    const url = `assets/neighborhoods?floorIds[]=${this.selectedFloors.join('&floorIds[]=')}`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.allNeighborhoods = res?.items || [];
          this.selecteNeighborhoods = this.allNeighborhoods.map((x: any) => x.NeighborhoodId);
          if (!this.allNeighborhoods.length && this.isGroupByNeiborhood) {
            this.groupBy = GroupBy.AreaCategory;
          }
        },
        error: this.errorFn
      }), 'neiborhoodsSub');
  }

  private loadAreaCategories(): void {
    this.loadingSubject.next(true);
    let url: string = 'assets/area-categories-v2';
    url = `${url}?include_capacity=1&include_area_type=1`;
    url = `${url}&floorIds[]=${this.selectedFloors.join('&floorIds[]=')}`;
    if (this.isNotAllNeiborhoodSelected) {
      url = `${url}&neighborhoodIds=${this.selecteNeighborhoods}`;
    }
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.allCategories = (res?.items || []);
          this.selectedCategories = this.allCategories.map((x: any) => x.AreaCategoryId);
        },
        error: this.errorFn
      }), 'areaCategoriesSub');
  }

}
