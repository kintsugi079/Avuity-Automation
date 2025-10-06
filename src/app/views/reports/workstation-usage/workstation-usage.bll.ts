import { Injectable, Injector } from '@angular/core';
import { FormControl } from '@angular/forms';
import { PopoverController } from '@ionic/angular';
import Vector from 'ol/layer/Vector';
import Map from 'ol/Map';
import { BehaviorSubject, Observable, Subject, catchError, finalize, forkJoin, take, throwError } from 'rxjs';
import { Weekday } from '../../../commons/days';
import { HeatMapService } from '../../../services/heat-map/heatmap.service';
import { NumberParamValue, SystemService } from '../../../services/system/system.service';
import { isFloat, isUndefined, toFixed } from '../../../utils/utils';
import { Option } from '../../shared/models/options';
import { BaseReportBll } from '../base.report.bll';
import { AreaDetailsComponent } from './area-details/area-details.component';

const AVG_DAYS: string = 'avgDays';

@Injectable()
export class WorkstationUsageBll extends BaseReportBll {

  location: string;

  building: string;

  neighborhoods: string[] = [];

  allNeighborhoods: any[] = [];

  assets: any;

  floorOptions: Option[]; // Floor options grouped by building

  allFloorOptions: Option[]; // All floor options

  floorsControl = new FormControl([]);

  highlightBy = new FormControl('both');

  labelBy = new FormControl('active');

  showAvgDays: boolean;

  params: { [key: string]: any }; // Filter params

  tableColumns: string[];

  tableData: any;

  wksByFloors: any[];

  wksByNeighborhoods: any[];

  dailyUsageByFloors: any[];

  dailyUsageByNeighborhoods: any[];

  dpType1: string = 'count'; // day peak value type for floors table

  dpType2: string = 'count'; // day peak value type for neighborhoods table

  selectedIndex: number;

  showMap: boolean;

  fullscreen: boolean;

  readonly maxFloors: number = 4;

  private total: { [key: string]: { [key: string]: number } } = {};

  private allBuildings: any[];

  private allFloors: any[];

  private selectedBuildingObj: any;

  private selectedArea: any;

  private mapItems: any[];

  private readonly maps: Map[] = [];

  private readonly layersData: any[] = [];

  readonly highlightByList: { [key: string]: string }[] = [
    { label: 'Both Active / Passive', value: 'both' },
    { label: 'Active', value: 'active' },
    { label: 'Passive', value: 'passive' },
    { label: 'Avg. days per week used', value: AVG_DAYS }
  ];

  readonly labelByList: { [key: string]: string }[] = [
    { icon: 'schedule', label: 'Active Hrs', value: 'active' },
    { icon: 'schedule', label: 'Passive Hrs', value: 'passive' },
    { icon: 'schedule', label: 'Total Hrs', value: 'total' },
    { icon: 'calendar_today', label: 'Avg. days per week used', value: AVG_DAYS }
  ];

  get canSearch(): boolean {
    return !!this.location
      && this.weekdays.length > 0
      && ((this.selectedFloors.length > 0) || (this.neighborhoods.length > 0))
      && !this.dateError
      && !this.timeError;
  }

  get activeColor(): string {
    return this.system.activeColor;
  }

  get passiveColor(): string {
    return this.system.passiveColor;
  }

  get colorLegends(): NumberParamValue[] {
    return this.system.wokrstationUsageColorLegends;
  }

  get floors(): string[] {
    return this.params?.floors;
  }

  get selectedFloors(): string[] {
    return this.floorsControl.value || [];
  }

  private get isNeiborhoodSelected(): boolean {
    return this.neighborhoods.length > 0;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private responseLoadingSubject = new Subject<boolean>();
  public isResponseLoading$ = this.responseLoadingSubject.asObservable();
  private isExportingSubject = new Subject<boolean>();
  public isExporting$ = this.isExportingSubject.asObservable();

  private wksuSubject = new BehaviorSubject<boolean>(false);

  get isWksuLoading(): boolean {
    return this.wksuSubject.getValue();
  }

  constructor(injector: Injector,
    private system: SystemService,
    private mapService: HeatMapService,
    private popoverController: PopoverController
  ) {
    super(injector);
  }

  protected onDestroy(): void {
    const len = this.maps.length;
    for (let i = 0; i < len; i++) {
      const map = this.maps[i];
      if (map) {
        map.dispose();
      }
    }
    this.maps.length = 0;
    this.layersData.length = 0;
    super.onDestroy();
  }

  setFullscreen(status: boolean): void {
    this.fullscreen = status;
  }

  private warnMessage(): void {
    this.toast.showSnackbar({
      message: 'Maximum 4 floors can be selected',
      panelClass: 'warn',
      verticalPosition: 'top'
    });
  }

  onLocationChanged(): void {
    if (this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter(
        (x: any) => x.locationId == this.location
      );
      this.building = this.assets.buildings[0]?.buildingId;
    }
  }

  onBuildingChanged(): void {
    if (this.building && this.assets?.buildings) {
      this.selectedBuildingObj = this.assets.buildings.find((x: any) => x.buildingId == this.building);
      const floors = this.allFloors.filter((x: any) => x.buildingId == this.building);
      this.assets.floors = floors;
      this.floorOptions = floors.map(x => {
        return { name: x.floorName, value: x.floorId };
      });
      // Load neighborhoods when building is selected
      this.loadNeighborhoods();
    }
  }

  onFloorsChanged(): void {
    const length = this.selectedFloors.length;
    if (!length) {
      return;
    }
    // Clear neighborhoods when floors are selected
    this.neighborhoods = [];
  }

  onNeighborhoodsChanged(): void {
    // Clear floors when neighborhoods are selected
    if (this.neighborhoods.length > 0) {
      this.floorsControl.setValue([]);
    }
  }

  onMaxFloor(event: any): void {
    if (event == 'max') {
      this.warnMessage();
    }
  }

  onWeekdays(days: Weekday[]): void {
    this.weekdayList = days;
  }

  onWeekdaySelectionError(error: boolean): void {
    this.dateError = error;
  }

  onDatesSelectionError(error: boolean): void {
    this.dateError = error;
  }

  getTotalActiveAreas(floor: string): number {
    return this.total[floor]?.activeCount || 0;
  }

  getTotalPassiveAreas(floor: string): number {
    return this.total[floor]?.passiveCount || 0;
  }

  mapId(i: number): string {
    return `map-${i}`;
  }

  onHighlight(update?: boolean): void {
    const highlight = this.highlightBy.value;
    const label = this.labelBy.value;

    if (highlight == AVG_DAYS) {
      if (label == AVG_DAYS) {
        this.showAvgDays = true;
        this.onAvgDays();
      } else {
        this.showAvgDays = false;
        this.labelBy.setValue(AVG_DAYS);
      }
    } else {
      this.showAvgDays = false;
      if (label == AVG_DAYS) {
        switch (highlight) {
          case 'both':
            this.labelBy.setValue('total');
            break;
          case 'active':
          case 'passive':
            this.labelBy.setValue(highlight);
            break;
          default:
            break;
        }
      }
    }

    const activeColor = this.activeColor;
    const passiveColor = this.passiveColor;
    const items = Object.entries(this.mapItems);
    const len = this.layersData.length;
    for (let i = 0; i < len; i++) {
      const data = this.layersData[i];
      const entires = data.entries();
      for (const [index, _val] of entires) {
        const di = data[index];
        const size = items.length;
        for (let j = 0; j < size; j++) {
          const floor = items[j];
          const id = floor[0];
          if (di.FloorId == id) {
            let total: { [key: string]: number };
            if (!update) {
              total = this.total[id];
              if (!total) {
                this.total[id] = total = { activeCount: 0, passiveCount: 0 };
              }
            }
            const fe = Object.entries(floor[1]);
            const length = fe.length;
            for (let k = 0; k < length; k++) {
              const a = fe[k];
              if (di.data.AreaId == a[0]) {
                const o: any = a[1];
                // New logic: If both active and passive mins are zero, treat as passive (unused)
                const isUnused = (!o.activeMins || o.activeMins === 0) && (!o.passiveMins || o.passiveMins === 0);
                const active = o.activePercentage >= o.passivePercentage;
                if (total) {
                  (active && !isUnused) ? total.activeCount++ : total.passiveCount++;
                }
                switch (highlight) {
                  case 'both':
                    di.color = isUnused ? passiveColor : (active ? activeColor : passiveColor);
                    break;
                  case 'active':
                    di.color = isUnused ? passiveColor : (active ? activeColor : undefined);
                    break;
                  case 'passive':
                    di.color = isUnused ? passiveColor : (active ? undefined : passiveColor);
                    break;
                  case AVG_DAYS:
                    const val = o.daysUsedPerWeek || 0;
                    di.color = this.system.getWorkstationUsageColor(val);
                    break;
                  default:
                    break;
                }
              }
            }
          }
        }
      }
    }
    if (update) {
      this.redrawOriginalLayers();
    } else {
      Object.freeze(this.total);
    }
  }

  onLabel(update?: boolean): void {
    const label = this.labelBy.value;
    const highlight = this.highlightBy.value;

    if (label == AVG_DAYS) {
      if (highlight == AVG_DAYS) {
        this.showAvgDays = true;
        if (update) {
          this.onAvgDays();
        }
      } else {
        this.showAvgDays = false;
        this.highlightBy.setValue(AVG_DAYS);
      }
    } else {
      this.showAvgDays = false;
      if (highlight == AVG_DAYS) {
        switch (label) {
          case 'total':
            this.highlightBy.setValue('both');
            break;
          case 'active':
          case 'passive':
            this.highlightBy.setValue(label);
            break;
          default:
            break;
        }
      }
    }

    const items = Object.entries(this.mapItems);
    const len = this.layersData.length;
    for (let i = 0; i < len; i++) {
      const data = this.layersData[i];
      const entries = data.entries();
      for (const [index, _val] of entries) {
        const di = data[index];
        const size = items.length;
        for (let j = 0; j < size; j++) {
          const floor = items[j];
          const id = floor[0];
          if (di.FloorId == id) {
            const fe = Object.entries(floor[1]);
            const length = fe.length;
            for (let k = 0; k < length; k++) {
              const a = fe[k];
              if (di.data.AreaId == a[0]) {
                const o: any = a[1];
                switch (label) {
                  case 'total':
                    {
                      const totalHrs = toFixed(o.ttlMins / 60);
                      di.data.label = String(totalHrs);
                    }
                    break;
                  case 'active':
                    {
                      const activeHrs = toFixed(o.activeMins / 60);
                      di.data.label = String(activeHrs);
                    }
                    break;
                  case 'passive':
                    {
                      const totalHrs = toFixed(o.ttlMins / 60);
                      const activeHrs = toFixed(o.activeMins / 60);
                      const passiveHrs = toFixed(totalHrs - activeHrs);
                      di.data.label = String(passiveHrs);
                    }
                    break;
                  case AVG_DAYS:
                    {
                      const val = o.daysUsedPerWeek;
                      di.data.label = String(isFloat(val) ? toFixed(val) : val);
                    }
                    break;
                  default:
                    break;
                }
              }
            }
          }
        }
      }
    }
    if (update) {
      this.redrawOriginalLayers();
    }
  }

  private onAvgDays(): void {
    if (this.isWksuLoading) {
      return;
    }
    const building = this.params.building;
    const buildings = this.params.buildings;
    const previous = this.selectedIndex;
    this.selectedIndex = buildings.findIndex((x: any) => x.id == building);
    if (!isUndefined(previous) && this.selectedIndex != previous) {
      // Tab change
      return;
    }
    this.loadWorkStationUsage(building);
  }

  loadSensorAssets(): void {
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0';
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const assets = { locations: [], buildings: [], floors: [] };
            assets.locations = res.data.map((x: any) => {
              return {
                locationId: x.locationId,
                locationName: x.locationName
              };
            });
            assets.buildings = res.data.map((x: any) => {
              return {
                locationId: x.locationId,
                buildingId: x.buildingId,
                buildingName: x.buildingName
              };
            });
            assets.floors = res.data.map((x: any) => {
              return {
                buildingId: x.buildingId,
                buildingName: x.buildingName,
                floorId: x.floorId,
                floorName: x.floorName
              };
            });

            // Filter assets to get unique obj
            assets.locations = assets.locations.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.locations.findIndex(x => {
                  return JSON.stringify(x) === _thing;
                })
              );
            });

            assets.buildings = assets.buildings.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.buildings.findIndex(x => {
                  return JSON.stringify(x) === _thing;
                })
              );
            });

            assets.floors = assets.floors.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.floors.findIndex(x => {
                  return JSON.stringify(x) === _thing;
                })
              );
            });

            this.allBuildings = assets.buildings;
            this.allFloors = assets.floors;

            this.allFloorOptions = this.allFloors.map(x => {
              return { name: x.floorName, value: x.floorId };
            });

            if (this.location) {
              assets.buildings = assets.buildings.filter(x => {
                return x.locationId == this.location;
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

  private loadNeighborhoods(): void {
    if (!this.building) {
      return;
    }
    this.loadingSubject.next(true);
    const url: string = `assets/neighborhoods?BuildingId=${this.building}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(
          take(1),
          finalize(() => this.loadingSubject.next(false))
        )
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.allNeighborhoods = res?.items || [];
          this.neighborhoods = [];
        }), 'neighborhoodsSub');
  }

  onSearch(): void {
    if (!this.canSearch) {
      return;
    }
    this.responseLoadingSubject.next(true);
    this.total = {};
    this.showMap = false;
    this.clearMaps();
    this.getMapProcesses();
    this.loadReportData();
  }

  private getMapProcesses(floors?: string[]): Observable<any>[] {
    const batch: Observable<any>[] = [];
    let selectedFloors: any[];
    if (this.isNeiborhoodSelected) {
      // If searching by neighborhoods, get all floors for the selected building
      selectedFloors = floors || (this.assets.floors || []).map((x: any) => x.floorId);
    } else {
      selectedFloors = this.selectedFloors;
    }
    selectedFloors.forEach((floor: string) => {
      const url = `map/sensor-data?floorId=${floor}`;
      batch.push(this.api.get(url));
    });
    this.copyParams(selectedFloors);
    this.storeParams();
    return batch;
  }

  private clearMaps(): void {
    const len = this.maps.length;
    for (let i = 0; i < len; i++) {
      const map = this.maps[i];
      if (!map) continue;
      const layers = [...map.getLayers().getArray()];
      const size = layers.length;
      for (let j = 0; j < size; j++) {
        const layer = layers[j];
        map.removeLayer(layer);
      }
      map.setTarget(null);
      map.dispose();
    }
    this.maps.length = 0;
    this.layersData.length = 0;
  }

  private copyParams(selectedFloors?: any[]): void {
    const params: any = {};
    params.isNeiborhoodSelected = this.isNeiborhoodSelected;
    params.startDate = this.moment(this.dateRange.from).format('YYYY-MM-DD');
    params.endDate = this.moment(this.dateRange.to).format('YYYY-MM-DD');
    params.weekdays = this.weekdays.sort((a: any, b: any) => a - b);
    params.building = this.building;
    params.buildings = this.findBuildings();
    params.floors = selectedFloors || this.selectedFloors;
    params.plans = params.floors.map((x: any) => this.getPlan(x));
    params.neighborhoods = this.neighborhoods;
    this.params = params;
    Object.freeze(params);
  }

  private storeParams(): void {
    this.storage.saveReportsWeekdays(this.params.weekdays);
    this.selectedBuildingObj = this.assets.buildings.find(
      (x: any) => x.buildingId == this.building
    );
    this.storage.saveReportsData({
      location: { locationId: this.location },
      building: this.selectedBuildingObj
    });
  }

  private findBuildings(): any[] {
    const buildings = this.selectedFloors
      .map(x => {
        const floor = this.allFloors.find(y => x == y.floorId);
        return { id: floor.buildingId, name: floor.buildingName };
      })
      .filter((x, i, self) => self.findIndex(s => x.id === s.id) === i);
    const found = buildings.find(x => x.id == this.building);
    if (!found) {
      const floor = this.allFloors.find(x => x.buildingId == this.building);
      const building = { id: floor.buildingId, name: floor.buildingName };
      buildings.push(building);
    }
    return buildings;
  }

  private getPlan(id: string): any {
    const floor = this.allFloors.find(x => id == x.floorId);
    const name = `${floor.buildingName} > ${floor.floorName}`;
    return Object.assign({ name }, floor);
  }

  private loadMapsData(batch: Observable<any>[]): void {
    this.responseLoadingSubject.next(true);
    this.addSubscription(
      forkJoin(batch)
        .pipe(take(1), finalize(() => this.responseLoadingSubject.next(false)))
        .subscribe({
          next: (arr: any[]) => {
            if (this.isDestroyed) {
              return;
            }
            for (let i = 0; i < arr.length; i++) {
              this.drawMap(arr[i], i);
            }
            this.showMap = true;
            this.drawTable();
            this.onHighlight();
            this.onLabel();
            this.redrawOriginalLayers();
          },
          error: this.errorFn
        }), 'mapDataSub');
  }

  private drawMap(res: any, index: number): void {

    if (this.params.isNeiborhoodSelected) {
      const ids = this.params.neighborhoods;
      const fn = (x: any) => ids.includes(x.neighborhoodId);
      res.areas = res.areas.filter(fn);
      res.layers = res.layers.filter(fn);
    }

    const layer = res.layers.map((raw: any, i: number) => {
      return {
        data: raw,
        FloorId: res.areas[i]?.FloorId
      };
    });

    const id = this.mapId(index);
    const map = this.mapService.generateMap(res.map, id);

    this.layersData.splice(index, 0, layer);
    this.maps.splice(index, 0, map);

    const features = this.mapService.createFeatures(layer);
    map.getLayers().extend([features]);

    map.getViewport().addEventListener('click', (e) => {
      const mapItems = Object.values(this.mapItems);
      map.forEachFeatureAtPixel(
        map.getEventPixel(e), async (feature, _layer) => {
          const props = feature.getProperties();
          this.selectedArea = { name: props.areaName };
          mapItems.forEach((floor: any) => {
            const fe = Object.entries(floor);
            fe.forEach((area: any) => {
              if (props.id == area[0]) {
                const id = area[1].AreaId;
                const areas = res.areas.filter((a: any) => a.AreaId == id);
                if (areas.length > 0) {
                  const name = areas[0].areaName;
                  const a = area[1];
                  const totalHrs = toFixed(a.ttlMins / 60);
                  const activeHrs = toFixed(a.activeMins / 60);
                  const passiveHrs = toFixed(totalHrs - activeHrs);
                  const val = a.daysUsedPerWeek;
                  const daysUsedPerWeek = isFloat(val) ? toFixed(val) : val;
                  this.selectedArea = {
                    name,
                    activeHrs,
                    passiveHrs,
                    totalHrs,
                    daysUsedPerWeek
                  };
                } else {
                  delete this.selectedArea;
                }
              }
            });
          });
          if (!this.fullscreen && this.selectedArea) {
            await this.openAreaDetails(e, this.selectedArea);
          }
        }
      );
    });
  }

  private async openAreaDetails(event: Event, area: any) {
    const popover = await this.popoverController.create({
      component: AreaDetailsComponent,
      backdropDismiss: true,
      translucent: true,
      event: event,
      side: 'right',
      alignment: 'center',
      reference: 'event',
      cssClass: 'popover-area-details',
      componentProps: { area }
    });
    return await popover.present();
  }

  private getReportUrl(): string {
    const { params } = this;
    let url: string = 'report-heat-map/get-active-passive';
    url = `${url}?startDate=${params.startDate}&endDate=${params.endDate}`;
    url = `${url}&wds=${params.weekdays}`;
    if (params.isNeiborhoodSelected) {
      url = `${url}&nbhs=${params.neighborhoods}`;
    } else {
      url = `${url}&fls=${params.floors}`;
    }
    return url;
  }

  private loadReportData(): void {
    this.responseLoadingSubject.next(true);
    delete this.tableData;
    const url = this.getReportUrl();
    this.addSubscription(this.api
      .get(url)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.responseLoadingSubject.next(false);
          return throwError(() => error);
        })
      )
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items = res?.items || {};
          const floors = Object.keys(items);
          if (!floors?.length) {
            this.responseLoadingSubject.next(false);
            if (res.message) {
              this.toast.showSnackbar({ message: res.message, panelClass: 'info' });
            }
            return;
          }
          this.mapItems = items;
          Object.freeze(items);
          const batch = this.getMapProcesses(floors);
          this.loadMapsData(batch);
        },
        error: this.errorFn
      }), 'reportDataSub');
  }

  private drawTable(): void {
    const cols = [];
    const mapItems = this.mapItems;
    const tableData = {};
    const floors = Object.keys(mapItems);
    const len = floors.length;
    for (let i = 0; i < len; i++) {
      const id = floors[i];
      const z = mapItems[id]['0'];
      if (!z) {
        return;
      }
      tableData[id] = [];
      const items = z.tableData;
      const ranges = Array.from(new Set(items.map((a: any) => a.range)))
        .sort((x: any, y: any) => x > y ? -1 : 1);
      const size = ranges.length;
      for (let j = 0; j < size; j++) {
        const range = ranges[j];
        const sun = items.find((i: any) => i.weekDay == 6 && i.range == range);
        if (sun && !cols.includes('sun')) {
          cols.push('sun');
        }
        const mon = items.find((i: any) => i.weekDay == 0 && i.range == range);
        if (mon && !cols.includes('mon')) {
          cols.push('mon');
        }
        const tue = items.find((i: any) => i.weekDay == 1 && i.range == range);
        if (tue && !cols.includes('tue')) {
          cols.push('tue');
        }
        const wed = items.find((i: any) => i.weekDay == 2 && i.range == range);
        if (wed && !cols.includes('wed')) {
          cols.push('wed');
        }
        const thu = items.find((i: any) => i.weekDay == 3 && i.range == range);
        if (thu && !cols.includes('thu')) {
          cols.push('thu');
        }
        const fri = items.find((i: any) => i.weekDay == 4 && i.range == range);
        if (fri && !cols.includes('fri')) {
          cols.push('fri');
        }
        const sat = items.find((i: any) => i.weekDay == 5 && i.range == range);
        if (sat && !cols.includes('sat')) {
          cols.push('sat');
        }
        const data: any = {
          range,
          sun: sun?.activeAreaCount || 0,
          mon: mon?.activeAreaCount || 0,
          tue: tue?.activeAreaCount || 0,
          wed: wed?.activeAreaCount || 0,
          thu: thu?.activeAreaCount || 0,
          fri: fri?.activeAreaCount || 0,
          sat: sat?.activeAreaCount || 0,
        }
        tableData[id].push(data);
      }
    }
    const columns = this.weekdayList.map(x => x.label.toLowerCase()).filter(x => cols.includes(x));
    this.tableColumns = ['range', ...columns];
    this.tableData = tableData;
  }

  private redrawOriginalLayers(): void {
    const size = this.maps.length;
    for (let i = 0; i < size; i++) {
      const map = this.maps[i];
      const layers = [...map.getLayers().getArray()];
      const length = layers.length;
      for (let j = 0; j < length; j++) {
        const layer = layers[j];
        if (layer instanceof Vector) {
          map.removeLayer(layer);
        }
      }
      const data = this.layersData[i];
      const features = this.mapService.createFeatures(data);
      map.getLayers().extend([features]);
    }
  }

  loadWorkStationUsage(building: string, isExport: boolean = false): void {
    if(isExport){
      delete this.dailyUsageByFloors;
      delete this.dailyUsageByNeighborhoods;
      this.isExportingSubject.next(true);
    }else{
      delete this.wksByFloors;
      delete this.wksByNeighborhoods;  
      this.wksuSubject.next(true);
    }
    const { params } = this;
    let url: string = `report-heat-map/get-workstation-usage`;
    url = `${url}?startDate=${params.startDate}&endDate=${params.endDate}`;
    url = `${url}&wds=${params.weekdays}&BuildingId=${building}&isExport=${isExport}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => {
          if(isExport){
            this.isExportingSubject.next(false);
          }else{
            this.wksuSubject.next(false);
          }
        }))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            if(isExport){
              this.dailyUsageByFloors = res.items.byFloor;
              this.dailyUsageByNeighborhoods = res.items.byNeighborhood;
              return;
            }
            this.wksByFloors = (res.items.floors || []).map((x: any) => {
              const avgWrkstnsUsedPerDay = parseInt(x.avgWrkstnsUsedPerDay);
              const usage = x.ttlWrkstns > 0 ? (x.avgWrkstnsUsedPerDay / x.ttlWrkstns) * 100 : 0;
              return {
                floorId: x.FloorId,
                floor: x.floorName,
                ttlWrkstns: x.ttlWrkstns,
                avgWrkstnsUsedPerDay: avgWrkstnsUsedPerDay,
                usage: Math.round(usage) + '%',
                notUsed: x.ttlWrkstns - avgWrkstnsUsedPerDay,
                singleDayPeak: x.singleDayPeak,
                singleDayPeakInPercent: x.ttlWrkstns > 0 ? Math.round((x.singleDayPeak / x.ttlWrkstns) * 100) + '%' : '0%',
                peakDate: x.peakDate,
                headCount: x.headCount
              }
            });
            this.wksByNeighborhoods = (res.items.neighborhoods || []).map((x: any) => {
              const avgWrkstnsUsedPerDay = parseInt(x.avgWrkstnsUsedPerDay);
              const usage = x.ttlWrkstns > 0 ? (x.avgWrkstnsUsedPerDay / x.ttlWrkstns) * 100 : 0;
              return {
                neighborhoodId: x.NeighborhoodId,
                neighborhood: x.neighborhoodName,
                ttlWrkstns: x.ttlWrkstns,
                avgWrkstnsUsedPerDay: avgWrkstnsUsedPerDay,
                usage: Math.round(usage) + '%',
                notUsed: x.ttlWrkstns - avgWrkstnsUsedPerDay,
                singleDayPeak: x.singleDayPeak,
                singleDayPeakInPercent: x.ttlWrkstns > 0 ? Math.round((x.singleDayPeak / x.ttlWrkstns) * 100) + '%' : '0%',
                peakDate: x.peakDate,
                headCount: x.headCount
              }
            });
          },
          error: this.errorFn
        }), 'workStationUsageSub');
  }

  async getFloors(neighborhoodId: string): Promise<string[]> {
    this.loadingSubject.next(true);
    return new Promise(async (resolve, reject) => {
      const url = `assets/get-floors-by-neighborhood?NeighborhoodId=${neighborhoodId}`;
      this.addSubscription(
        this.api.get(url)
          .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
          .subscribe({
            next: async (res) => {
              if (this.isDestroyed) {
                return;
              }
              const ids = (res.items || []).map((x: any) => x.FloorId);
              resolve(ids);
            },
            error: (error) => {
              reject(error)
            }
          }));
    });
  }

}
