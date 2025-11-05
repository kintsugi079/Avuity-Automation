import { Injectable, Injector } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { PopoverController } from '@ionic/angular';
import { pick } from 'lodash';
import Map from 'ol/Map';
import Vector from 'ol/layer/Vector';
import { Observable, Subject, catchError, finalize, forkJoin, take, throwError } from 'rxjs';
import { AssetsService } from '../../../services/assets/assets.service';
import { HeatMapService } from '../../../services/heat-map/heatmap.service';
import { SystemService } from '../../../services/system/system.service';
import { celsiusToFahrenheit } from '../../../utils/utils';
import { BaseReportBll } from '../base.report.bll';
import { AreaDetailsComponent } from './heat-map-area/area-details.component';
import { sensorAssets } from './heatmap.model';

const ALL_CATEGORIES = 'All Area Categories';

const AVG_OCCUPANCY = 'Average Occupancy';

export const TIME_USED = 'Time Used';

@Injectable()
export class HeatMapBll extends BaseReportBll {

  readonly maxFloors: number = 4;

  selectedLocation: any;

  selectedBuilding: any;

  selectedFloors: any[] = [];

  selectedAreaTypes: any[] = [];

  selectedAmenities: any[] = [];

  private allBuildings: any[];

  private allFloors: any[];

  allCategories: any[] = [];

  areaTypes: any[];

  amenities: any[];

  allAssets: any;

  assets: any;

  selectedCategory: string = ALL_CATEGORIES;

  allNeighborhoods: any[] = [];

  neighborhoodIds: string[] = [];

  loadMap: boolean;

  floorsToggle: boolean = false;

  selectedArea: any; // start

  isPopoverOpen: boolean = false;

  tempInF: boolean = true;

  tableDataColumns: string[] = ['AreaCategory'];

  tableDataColumnsPeak: string[] = ['AreaCategory'];

  tableData: any;

  floorsData: any[] = []; // selected floors

  private fullscreen: boolean;

  private labelSelected: string = TIME_USED;

  private highlightSelected: string = TIME_USED;

  private preventOnChange: boolean = false;

  private formGroup: FormGroup;

  private readonly layersData: any[] = [];

  private readonly maps: Map[] = [];

  private heatMapItems: any[];

  private params: any = {};

  private get floorIds(): string[] {
    return this.floorsData.map((x: any) => x.floorId);
  }

  get floors(): any[] {
    return this.params.floorsData;
  }

  get count(): number {
    return this.layersData.length;
  }

  get buildingControl() {
    return this.formGroup.get('buildingId');
  }

  get floorControl() {
    return this.formGroup.get('floorId');
  }

  get isNotAllNeiborhoodSelected(): boolean {
    const len1 = this.neighborhoodIds?.length || 0;
    const len2 = this.allNeighborhoods?.length || 0;
    return len1 > 0 && len1 < len2;
  }

  get canSearch(): boolean {
    return this.floorsData.length > 0 && this.weekdays.length > 0 && !this.dateError && !this.timeError;
  }

  readonly highlightByList: any[] = [
    { icon: 'clock', value: TIME_USED, unit: '%', range: ['0', '1-25', '26-50', '51-75', '>=76'], colors: ['#000000', '#000000', '#000000', '#000000', '#000000'] },
    { icon: 'average-occupancy', value: 'Average Occupancy', unit: 'unit', range: ['0', '1-25', '26-50', '51-75', '>=76'] },
    { icon: 'sound', value: 'Sound', unit: 'dB', range: ['<=50', '51-65', '66-80', '>=81'] },
    { icon: 'light', value: 'Light', unit: 'lux', range: ['<=100', '101-500', '501-9,999', '>=10,000'] },
    { icon: 'temperature', value: 'Temperature', unit: this.tempInF ? '˚F' : '˚C', range: ['<=68', '69-72', '73-76', '>=77'] },
    { icon: 'humidity', value: 'Humidity', unit: '%', range: ['<=30', '31-50', '51-69', '>=70'] },
  ];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private responseLoadingSubject = new Subject<boolean>();
  public isResponseLoading$ = this.responseLoadingSubject.asObservable();

  constructor(
    injector: Injector,
    private system: SystemService,
    private snackbar: MatSnackBar,
    private mapService: HeatMapService,
    private popoverController: PopoverController,
    private assetsService: AssetsService
  ) {
    super(injector);
    this.toast.setSnackbar(this.snackbar); // Set fullscreen container based snackbar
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

  setHeatMapForm(form: FormGroup): void {
    this.formGroup = form;
  }

  setFullscreen(status: boolean): void {
    this.fullscreen = status;
  }

  setWeekdays(weekdays: string[]): void {
    this.weekdays = weekdays;
    this.daysCountFn();
  }

  downloadPng(i: number, callback?: any): void {
    const floor = this.floors[i];
    const file: string = `Heat Map - ${floor.buildingName} > ${floor.floorName}.png`;
    this.mapService.downloadPng(this.maps[i], file, callback);
  }

  private copyParams(): void {
    const url = this.getReportUrl();
    const params = pick(this, [
      'isNotAllNeiborhoodSelected',
      'neighborhoodIds',
      'floorsData',
      'floorIds',
      'dayCount'
    ]);
    params.reportUrl = url;
    this.params = params;
    Object.freeze(params);
  }

  onSearch(): void {
    this.addSubscription(this.system.params$.subscribe((loaded: boolean) => {
      if (loaded) {
        this.search();
      }
    }), 'paramsSub');
  }

  private search(): void {
    const { valuesArray, rangesArray, colorsArray } = this.system.getHeatmapParamValues();
    this.responseLoadingSubject.next(true);
    this.loadMap = false;
    this.highlightByList.forEach((h) => {
      if (h.value === TIME_USED || h.value === AVG_OCCUPANCY) {
        h.range = [0, ...valuesArray];
        h.rangesArray = [0, ...rangesArray];
        h.colors = ['#9df2f2', ...colorsArray];
      }
    });
    this.daysCountFn();
    this.copyParams();
    this.clearMaps();
    const floorIds: string[] = this.params.floorIds;
    const length = floorIds.length;
    const batch = [];
    for (let i = 0; i < length; i++) {
      const url = `map/sensor-data?floorId=${floorIds[i]}&with_line_counter_sensor=2`;
      batch.push(this.api.get(url));
    }
    this.loadMapsData(batch);
    this.loadAreaTypes(floorIds);
    this.loadAmenities(floorIds);
    this.storeParams();
  }

  private storeParams(): void {
    this.storage.saveReportsWeekdays(this.weekdays);
    this.storage.saveReportsData({
      location: this.selectedLocation,
      building: this.selectedBuilding
    });
  }

  private getCategotyId(): number {
    let id: number = 0;
    if (this.selectedCategory && this.selectedCategory != ALL_CATEGORIES) {
      this.allCategories.forEach((x: any) => {
        if (x.categoryName === this.selectedCategory) {
          id = x.AreaCategoryId;
        }
      });
    }
    return id;
  }

  private getReportUrl(): string {
    const startDate = this.moment(this.dateRange.from).format('YYYY-MM-DD');
    const endDate = this.moment(this.dateRange.to).format('YYYY-MM-DD');
    const startTime = this.moment(this.startTime, 'hh:mm a').format('hh:mm a');
    const endTime = this.moment(this.endTime, 'hh:mm a').format('hh:mm a');
    let url: string = `report-heat-map?startDate=${startDate}&endDate=${endDate}`;
    url = `${url}&startTime=${startTime}&endTime=${endTime}`;
    url = `${url}&weekdays[]=${this.weekdays.join('&weekdays[]=')}`;
    url = `${url}&FloorIds[]=${this.floorIds.join('&FloorIds[]=')}`;
    const categoryId = this.getCategotyId();
    if (String(categoryId) != '0') {
      url = `${url}&AreaCategoryId=${categoryId}`;
    }
    if (this.neighborhoodIds.length > 0) {
      url = `${url}&NeighborhoodIds[]=${this.neighborhoodIds.join('&NeighborhoodIds[]=')}`;
    }
    return url;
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

  private loadAreaTypes(floorIds: string[]): void {
    this.loadingSubject.next(true);
    const url: string = `assets/area-types-v2?floorIds[]=${floorIds.join('&floorIds[]=')}&with_line_counter_sensor=2`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        const areaTypes = { areatypes: [] };
        areaTypes.areatypes = res.data.map((obj: any) => {
          return { AreaTypeId: obj.AreaTypeId, AreaTypeName: obj.AreaTypeName };
        });
        areaTypes.areatypes = areaTypes.areatypes.filter(
          (thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              areaTypes.areatypes.findIndex((obj: any) => {
                return JSON.stringify(obj) === _thing;
              })
            );
          }
        );

        // Filter area types with selected area category
        const aTypes = [];
        if (this.selectedCategory !== ALL_CATEGORIES) {
          const areaCategory = this.allCategories.find(item => item.categoryName == this.selectedCategory)
          areaCategory.areaTypes.forEach((item: any) => {
            aTypes.push({ AreaTypeId: item.id, AreaTypeName: item.name });
          })
          areaTypes.areatypes = aTypes;
        }
        // Filter area types with selected area category

        this.areaTypes = areaTypes.areatypes;
        const idsToRemove = [];

        if (this.selectedAreaTypes) {
          this.selectedAreaTypes.forEach((id) => {
            const sa = this.areaTypes.find((at: any) => at.AreaTypeId == id)
            if (!sa) idsToRemove.push(id)
          })
        }
        this.selectedAreaTypes = this.selectedAreaTypes.filter(item => !idsToRemove.includes(item));
        if (this.selectedAreaTypes?.length > 0) {
          this.applyFilters();
        }
      }), 'areaTypesSubscription');
  }

  private loadAmenities(floorIds: string[]): void {
    this.loadingSubject.next(true);
    let url: string = `assets/amenities-v2?floorIds[]=${floorIds.join('&floorIds[]=')}`;
    const categoryId = this.getCategotyId();
    if (String(categoryId) != '0') {
      url = `${url}&AreaCategoryIds=${categoryId}`;
    }
    if (this.neighborhoodIds.length > 0) {
      url = `${url}&neighborhoodIds=${this.neighborhoodIds.join(',')}`;
    }

    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.loadMap = true;
          this.amenities = res.data;
          const idsToRemove = [];
          if (this.selectedAmenities) {
            this.selectedAmenities.forEach((id) => {
              const sa = this.amenities.find((am: any) => am.AmenityId == id)
              if (!sa) idsToRemove.push(id)
            });
          }
          this.selectedAmenities = this.selectedAmenities.filter(item => !idsToRemove.includes(item));
          if (this.selectedAmenities?.length > 0) {
            this.applyFilters();
          }
        },
        error: this.errorFn
      }), 'amenitiesSubscription');
  }

  async loadSensorAssets() {
    this.loadingSubject.next(true);
    return new Promise(async (resolve, reject) => {
      const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0';
      this.addSubscription(this.api
        .get(url)
        .pipe(
          take(1),
          finalize(() => this.loadingSubject.next(false)),
          catchError((error: any) => {
            reject(error);
            return throwError(() => error);
          }))
        .subscribe({
          next: (res: sensorAssets) => {
            const assets = { locations: [], buildings: [], floors: [] };
            this.allAssets = res;
            assets.locations = this.assetsService.getLocations(res);
            assets.buildings = this.assetsService.getBuildings(res);
            assets.floors = this.assetsService.getFloors(res);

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

            if (this.selectedLocation) {
              assets.buildings = assets.buildings.filter((building) => {
                return building.locationId === this.selectedLocation?.locationId;
              });
            }
            if (this.selectedBuilding) {
              assets.floors = assets.floors.filter((floor) => {
                return floor.buildingId === this.selectedBuilding.buildingId;
              });
            }
            this.assets = assets;

            if (this.assets.floors) {
              resolve(true)
            }
          },
          error: this.errorFn
        }));
    });
  }

  onLocationChanged(event: any): void {
    const locationId = event.detail.value;
    this.selectedLocation = locationId;
    if (this.assets?.locations?.length) {
      this.assets.locations.forEach((x: any) => {
        if (x.locationId === locationId) {
          this.selectedLocation = x;
        }
      });
    }
    this.assets.buildings = this.allBuildings.filter(
      (x: any) => x.locationId === locationId
    );
    if (this.buildingControl.value) {
      this.buildingControl.reset(null, { emitEvent: false });
    }
    this.selectedCategory = ALL_CATEGORIES;
    this.selectedBuilding = null;
    this.selectedAmenities = [];
    this.selectedAreaTypes = [];
    this.floorsToggle = true;
    if (!this.selectedLocation) {
      this.selectedLocation = null;
    }
  }

  onBuildingChanged(event: any): void {
    const buildingId = event.detail.value;
    if (this.assets?.buildings?.length) {
      this.assets.buildings.forEach((x: any) => {
        if (x.buildingId === buildingId) {
          this.selectedBuilding = x;
        }
      });
    }
    this.assets.floors = this.allFloors.filter((x: any) => {
      return x.buildingId === this.selectedBuilding?.buildingId;
    });
    this.selectedCategory = ALL_CATEGORIES;
    this.floorsToggle = false;

    const floorIds = this.floorIds;
    if (floorIds.length) {
      const selectedFloors = this.assets.floors.filter((x: any) => floorIds.includes(x.floorId));
      this.updateSelectedFloors(selectedFloors, false);
      this.loadNeighborhoods(floorIds);
    }
  }

  async onFloorsSelected(event: any) {
    this.selectedFloors = event.detail.value;
    this.selectedCategory = ALL_CATEGORIES;
    if (!this.preventOnChange) {
      if (this.floorsData.length < this.maxFloors) {
        const array = this.floorsData.filter((x: any) => x.buildingId != this.selectedBuilding?.buildingId);
        this.selectedFloors.forEach((x: any) => {
          array.push(
            {
              buildingName: this.assets?.buildings.find((y: any) => x.buildingId == y.buildingId)?.buildingName,
              buildingId: x.buildingId,
              floorId: x.floorId,
              floorName: x.floorName
            });
        });
        this.floorsData = array.filter((item, index, self) => self.findIndex(v => v.floorId === item.floorId) === index);
      }
      else {
        const selectedFloors = this.selectedFloors.filter(x => this.floorsData.find((f) => f.floorId == x.floorId));
        this.updateSelectedFloors(selectedFloors, false);
        await this.dismissPopover();
        this.warnMaxFloors();
      }
    } else {
      this.preventOnChange = false;
    }
    const floorIds = this.floorIds;
    if (floorIds.length) {
      this.loadNeighborhoods(floorIds);
    } else {
      this.allNeighborhoods.length = 0;
      this.neighborhoodIds.length = 0;
      this.loadingSubject.next(false);
    }
  }

  private async dismissPopover() {
    const popover = await this.popoverController.getTop();
    if (popover) await popover.dismiss();
  }

  onNeighborhoodsChange(): void {
    this.loadAreaCategories();
  }

  warnMaxFloors(): void {
    if (this.floorsData.length == this.maxFloors) {
      this.toast.presentToast(`You can select maximum ${this.maxFloors} floors`, 2000, 'warn');
    }
  }

  private loadNeighborhoods(floorIds: string[]): void {
    this.loadingSubject.next(true);
    const url: string = `assets/neighborhoods?floorIds[]=${floorIds.join('&floorIds[]=')}`;
    this.addSubscription(this.api.get(url)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.allNeighborhoods = res?.items || [];
          const id = this.route.snapshot.queryParamMap.get('neighborhoodId');
          this.neighborhoodIds = id ? [id] : [];
        },
        error: this.errorFn
      }), 'neiborhoodsSubscription');
  }

  private loadAreaCategories(): void {

    this.loadingSubject.next(true);

    let url: string = 'assets/area-categories-v2';
    url = `${url}?floorIds[]=${this.floorIds.join('&floorIds[]=')}`;
    url = `${url}&include_capacity=1&include_area_type=1&with_line_counter_sensor=2`;
    if (this.neighborhoodIds.length > 0) {
      url = `${url}&neighborhoodIds=${this.neighborhoodIds}`;
    }

    const assets = { areaCategories: [{ AreaCategoryId: '0', categoryName: ALL_CATEGORIES }] };

    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          assets.areaCategories = res.items.map((x: any) => {
            return {
              AreaCategoryId: x.AreaCategoryId,
              categoryName: x.categoryName,
              areaTypes: x.areaTypes
            };
          });
          assets.areaCategories = assets.areaCategories.filter(
            (item, index) => {
              const _thing = JSON.stringify(item);
              return (
                index ===
                assets.areaCategories.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            }
          );
          assets.areaCategories.unshift({
            AreaCategoryId: '0',
            categoryName: ALL_CATEGORIES,
          });
          this.allCategories = assets.areaCategories;
        },
        error: this.errorFn
      }), 'areaCategorySubscription');
  }

  private loadMapsData(batch: Observable<any>[]): void {
    this.responseLoadingSubject.next(true);
    this.addSubscription(forkJoin(batch)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.responseLoadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: (arr: any[]) => {
          if (this.isDestroyed) {
            return;
          }
          const len = arr.length;
          for (let i = 0; i < len; i++) {
            const res = arr[i];
            this.drawMap(res, i);
          }
          this.loadReportHeatmap();
        },
        error: this.errorFn
      }), 'heatMapSubscription');
  }

  private drawMap(res: any, index: number): void {

    const hoursPerDay = this.moment(this.endTime, 'hh:mm a').diff(this.moment(this.startTime, 'hh:mm a'), 'minutes') / 60;
    const dayCount = this.params.dayCount || 0;
    const totalHoursSelection = hoursPerDay * dayCount;

    if (this.neighborhoodIds.length > 0) {
      const fn = (x: any) => this.params.neighborhoodIds.includes(x.neighborhoodId);
      res.areas = res.areas.filter(fn);
      res.layers = res.layers.filter(fn);
    }

    let i = -1;
    const layer = res.layers.map((raw: any) => {
      i++;
      return {
        data: raw,
        isSensor: 0,
        color: null,
        waiting: null,
        occupancy: null,
        FloorId: res.areas[i]?.FloorId
      };
    });

    const id = `map${index}`;
    const map = this.mapService.generateMap(res.map, id);

    this.layersData.splice(index, 0, layer);
    this.maps.splice(index, 0, map);

    const features = this.mapService.createFeatures(layer);
    map.getLayers().extend([features]);

    map.getViewport().addEventListener('click', (e) => {
      const mapItems = Object.values(this.heatMapItems);
      map.forEachFeatureAtPixel(
        map.getEventPixel(e), async (feature, _layer) => {
          this.selectedArea = {
            areaName: feature.getProperties().areaName,
            time: 0,
            avgCapacity: 0,
            capacity: 0,
            avgOccupancy: 0,
            peakOccupancy: 0,
            avgHrs: 0,
            sound: 0,
            light: 0,
            temp: 0,
            humidity: 0
          };
          mapItems.forEach((floor: any) => {
            const floorEntries = Object.entries(floor);
            floorEntries.forEach((area: any) => {
              if (feature.getProperties().id == area[0]) {
                const avgCapacity = area[1].avgOccupancy
                  ? parseFloat(area[1].avgOccupancy.toFixed(1)) : 0;
                const capacity = area[1].capacity || 0;
                // Simplified Avg. Hours/Day formula:
                // (Time Used % * total hours in selection) / # of days
                const timeUsedPercent = area[1].avgUtilization || 0;
                const avgHrs = dayCount ? parseFloat(((((timeUsedPercent) / 100) * totalHoursSelection) / dayCount).toFixed(2)) : 0;
                const ar = res.areas.filter((a: any) => {
                  return a.AreaId == area[1].AreaId;
                });

                if (ar.length > 0) {
                  this.selectedArea = {
                    areaName: ar[0].areaName,
                    time: Math.ceil(area[1].avgUtilization || 0),
                    avgCapacity: avgCapacity,
                    capacity: capacity,
                    avgOccupancy:
                      !avgCapacity || !capacity
                        ? 0
                        : parseFloat(
                          ((avgCapacity / capacity) * 100).toFixed(1)
                        ),
                    peakOccupancy: area[1].peakOccupancy,
                    avgHrs: avgHrs,
                    sound: Math.ceil(area[1].dbs),
                    light: Math.ceil(area[1].lux),
                    temp: Math.ceil(this.tempInF ? celsiusToFahrenheit(area[1].temp) : area[1].temp),
                    humidity: Math.ceil(area[1].humidity)
                  };
                } else {
                  this.selectedArea = null;
                }
              }
            });
          });
          if (!this.fullscreen && this.selectedArea) {
            await this.openAreaDetails(e);
          } else if (this.selectedArea) {
            this.isPopoverOpen = !this.isPopoverOpen;
          }
        }
      );
    });
  }

  private async openAreaDetails(event: Event) {
    const popover = await this.popoverController.create({
      component: AreaDetailsComponent,
      backdropDismiss: true,
      translucent: true,
      cssClass: 'popover-area-details',
      event: event,
      side: 'right',
      alignment: 'center',
      reference: 'event',
      componentProps: { selectedArea: this.selectedArea }
    });
    return await popover.present();
  }

  private loadReportHeatmap(): void {
    this.responseLoadingSubject.next(true);
    delete this.tableData;
    this.tableDataColumns = ['AreaCategory'];
    this.tableDataColumnsPeak = ['AreaCategory'];
    this.addSubscription(this.api.get(this.params.reportUrl)
      .pipe(take(1), finalize(() => this.responseLoadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const mapItems = res?.items || [];
          this.heatMapItems = mapItems;
          Object.freeze(this.heatMapItems);

          const tableData = {};
          Object.keys(mapItems).forEach(floorId => {
            const z = mapItems[floorId]['0'];
            if (!z) {
              return;
            }
            tableData[floorId] = [];
            const items = z.tableData;
            const catIds = Array.from(new Set(mapItems[floorId][0].tableData.map(a => a.AreaCategoryId)));
            catIds.forEach(catId => {
              const sun = items.find((i: any) => i.weekDay == 6 && i.AreaCategoryId == catId);
              if (sun && !this.tableDataColumns.includes('sunAvg')) {
                this.tableDataColumns.push('sunAvg');
                this.tableDataColumnsPeak.push('sunPeak');
              }
              const mon = items.find((i: any) => i.weekDay == 0 && i.AreaCategoryId == catId);
              if (mon && !this.tableDataColumns.includes('monAvg')) {
                this.tableDataColumns.push('monAvg');
                this.tableDataColumnsPeak.push('monPeak');
              }
              const tue = items.find((i: any) => i.weekDay == 1 && i.AreaCategoryId == catId);
              if (tue && !this.tableDataColumns.includes('tueAvg')) {
                this.tableDataColumns.push('tueAvg');
                this.tableDataColumnsPeak.push('tuePeak');
              }
              const wed = items.find((i: any) => i.weekDay == 2 && i.AreaCategoryId == catId);
              if (wed && !this.tableDataColumns.includes('wedAvg')) {
                this.tableDataColumns.push('wedAvg');
                this.tableDataColumnsPeak.push('wedPeak');
              }

              const thu = items.find((i: any) => i.weekDay == 3 && i.AreaCategoryId == catId);
              if (thu && !this.tableDataColumns.includes('thuAvg')) {
                this.tableDataColumns.push('thuAvg');
                this.tableDataColumnsPeak.push('thuPeak');
              }

              const fri = items.find((i: any) => i.weekDay == 4 && i.AreaCategoryId == catId);
              if (fri && !this.tableDataColumns.includes('friAvg')) {
                this.tableDataColumns.push('friAvg');
                this.tableDataColumnsPeak.push('friPeak');
              }

              const sat = items.find((i: any) => i.weekDay == 5 && i.AreaCategoryId == catId);
              if (sat && !this.tableDataColumns.includes('satAvg')) {
                this.tableDataColumns.push('satAvg');
                this.tableDataColumnsPeak.push('satPeak');
              }
              const category = this.allCategories.find((j: any) => j.AreaCategoryId == catId);

              if (!category) { return; }
              if (this.selectedCategory != ALL_CATEGORIES && category.categoryName != this.selectedCategory) { return; }
              const rowData = {
                categoryName: category.categoryName,
                sunAvg: sun ? parseFloat(sun.avgUtilization.toFixed(2)) : 0,
                monAvg: mon ? parseFloat(mon.avgUtilization.toFixed(2)) : 0,
                tueAvg: tue ? parseFloat(tue.avgUtilization.toFixed(2)) : 0,
                wedAvg: wed ? parseFloat(wed.avgUtilization.toFixed(2)) : 0,
                thuAvg: thu ? parseFloat(thu.avgUtilization.toFixed(2)) : 0,
                friAvg: fri ? parseFloat(fri.avgUtilization.toFixed(2)) : 0,
                satAvg: sat ? parseFloat(sat.avgUtilization.toFixed(2)) : 0,
                sunPeak: sun ? parseFloat(sun.peakUtilization.toFixed(2)) : 0,
                monPeak: mon ? parseFloat(mon.peakUtilization.toFixed(2)) : 0,
                tuePeak: tue ? parseFloat(tue.peakUtilization.toFixed(2)) : 0,
                wedPeak: wed ? parseFloat(wed.peakUtilization.toFixed(2)) : 0,
                thuPeak: thu ? parseFloat(thu.peakUtilization.toFixed(2)) : 0,
                friPeak: fri ? parseFloat(fri.peakUtilization.toFixed(2)) : 0,
                satPeak: sat ? parseFloat(sat.peakUtilization.toFixed(2)) : 0,
              }
              tableData[floorId].push(rowData);
            });
          });
          this.tableData = tableData;

          this.redrawOriginalLayers();

          if (this.selectedAreaTypes.length > 0 || this.selectedAmenities.length > 0) {
            this.applyFilters();
          }

          if (this.highlightSelected) {
            this.onHighlightChange(this.highlightSelected);
          }
          if (this.labelSelected) {
            this.onLabelChange(this.labelSelected);
          }
        },
        error: this.errorFn
      }), 'reportHeatMapSubscription');
  }

  showFloorPlan(i: number): void {
    const el = document.getElementById('container' + i);
    el && el.scrollIntoView({ behavior: 'smooth' });
  }

  removeSelectedFloor(floor: any): void {
    this.preventOnChange = true;
    this.floorsData = this.floorsData.filter((x: any) => x.floorId != floor.floorId);
    const floorIds = this.floorIds;
    const selectedFloors = (this.assets?.floors || []).filter((x: any) => floorIds.includes(x.floorId));
    this.updateSelectedFloors(selectedFloors);
  }

  updateSelectedFloors(floors: any[], emitEvent: boolean = true): void {
    this.floorControl.setValue(floors, { emitEvent });
  }

  private redrawOriginalLayers(): void {
    const size = this.maps.length;
    for (let i = 0; i < size; i++) {
      const map = this.maps[i];
      const mapLayers = [...map.getLayers().getArray()];
      mapLayers.forEach((layer) => {
        if (layer instanceof Vector) {
          map.removeLayer(layer);
        }
      });
      const layer = this.layersData[i];
      const features = this.mapService.createFeatures(layer);
      map.getLayers().extend([features]);
    }
  }

  onHighlightChange(highlight: string): void {
    this.highlightSelected = highlight;

    const mapItems = Object.entries(this.heatMapItems);
    const len = this.count;
    for (let i = 0; i < len; i++) {
      const data = this.layersData[i];
      const entires = data.entries();
      for (const [index, _val] of entires) {
        const di = data[index];
        mapItems.forEach((floor) => {
          if (di.FloorId == floor[0]) {
            const areaType = this.areaTypes.find(x => x.AreaTypeId == di.data.AreaTypeId);
            if (areaType) {
              if (highlight == TIME_USED || highlight == AVG_OCCUPANCY) {
                di.color = 'cyan';
              } else {
                di.color = 'blue';
              }
            }
            const floorEntries = Object.entries(floor[1]);
            floorEntries.forEach((a: any) => {
              const avgCapacity = a[1].avgOccupancy
                ? parseFloat(a[1].avgOccupancy.toFixed(1)) : 0;
              const capacity = a[1].capacity || 0;
              if (di.data.AreaId.toString() == a[0]) {
                if (highlight === TIME_USED) {
                  const hrsUsed = Math.ceil(a[1].avgUtilization || 0);
                  di.color = this.getSystemColor(hrsUsed);

                } else if (highlight == AVG_OCCUPANCY) {

                  const avgOccupancy = !avgCapacity || !capacity ? 0
                    : parseFloat(((avgCapacity / capacity) * 100).toFixed(1));
                  di.color = this.getSystemColor(avgOccupancy);

                } else if (highlight === 'Sound') {
                  const sound = Math.ceil(a[1].dbs);
                  if (sound <= 50) {
                    di.color = 'blue';
                  } else if (sound >= 51 && sound < 66) {
                    di.color = 'green';
                  } else if (sound >= 66 && sound < 80) {
                    di.color = 'yellow';
                  } else if (sound >= 80) {
                    di.color = 'red';
                  }
                } else if (highlight === 'Light') {
                  const light = Math.ceil(a[1].lux);
                  if (light <= 100) {
                    di.color = 'blue';
                  } else if (light >= 101 && light < 501) {
                    di.color = 'green';
                  } else if (light >= 501 && light < 10000) {
                    di.color = 'yellow';
                  } else if (light >= 10000) {
                    di.color = 'red';
                  }
                } else if (highlight === 'Temperature' && this.tempInF) {
                  const temp = Math.ceil(this.tempInF ? celsiusToFahrenheit(a[1].temp) : a[1].temp);
                  if (temp <= 68) {
                    di.color = 'blue';
                  } else if (temp > 68 && temp < 73) {
                    di.color = 'green';
                  } else if (temp >= 73 && temp < 77) {
                    di.color = 'yellow';
                  } else if (temp >= 77) {
                    di.color = 'red';
                  }

                } else if (highlight === 'Temperature' && !this.tempInF) {

                  const temp = Math.ceil(this.tempInF ? celsiusToFahrenheit(a[1].temp) : a[1].temp);
                  if (temp <= 20) {
                    di.color = 'blue';
                  } else if (temp >= 21 && temp <= 22) {
                    di.color = 'green';
                  } else if (temp >= 23 && temp <= 24) {
                    di.color = 'yellow';
                  } else if (temp >= 25) {
                    di.color = 'red';
                  }
                } else if (highlight === 'Humidity') {
                  const humidity = Math.ceil(a[1].humidity);
                  if (humidity <= 30) {
                    di.color = 'blue';
                  } else if (humidity > 30 && humidity < 51) {
                    di.color = 'green';
                  } else if (humidity >= 51 && humidity < 70) {
                    di.color = 'yellow';
                  } else if (humidity >= 70) {
                    di.color = 'red';
                  }
                }
              }
            });
          }
        });
      }
    }
    this.applyFilters();
  }

  onLabelChange(label: string): void {
    const hoursPerDay = this.moment(this.endTime, 'hh:mm a').diff(this.moment(this.startTime, 'hh:mm a'), 'minutes') / 60;
    const dayCount = this.params.dayCount || 0;
    const totalHoursSelection = hoursPerDay * dayCount;
    
    this.labelSelected = label;
    const mapItems = Object.entries(this.heatMapItems);
    const len = this.count;
    for (let i = 0; i < len; i++) {
      const data = this.layersData[i];
      const entries = data.entries();
      for (const [index, _val] of entries) {
        const di = data[index];
        mapItems.forEach((floor) => {
          if (di.FloorId == floor[0]) {
            const areaType = this.areaTypes.find(x => x.AreaTypeId == di.data.AreaTypeId);
            if (areaType) {
              if (label == TIME_USED || label == AVG_OCCUPANCY) {
                di.data.label = '0%';
              } else {
                di.data.label = '0';
              }
            }

            Object.entries(floor[1]).forEach((a: any) => {
              const avgCapacity = a[1].avgOccupancy
                ? parseFloat(a[1].avgOccupancy.toFixed(1))
                : 0;
              const capacity = a[1].capacity || 0;
              const timeUsedPercent = a[1].avgUtilization || 0;
              const avgHrs = dayCount ? parseFloat(((((timeUsedPercent) / 100) * totalHoursSelection) / dayCount).toFixed(2)) : 0;
              if (di.data.AreaId.toString() == a[0]) {
                if (label === TIME_USED)
                  di.data.label =
                    Math.ceil(a[1].avgUtilization || 0).toString() + '%';
                else if (label === 'Avg. Hours/Day')
                  di.data.label = avgHrs.toString();
                else if (label == AVG_OCCUPANCY)
                  di.data.label =
                    (!avgCapacity || !capacity
                      ? 0
                      : parseFloat(((avgCapacity / capacity) * 100).toFixed(1))
                    ).toString() + '%';
                else if (label === 'Avg. People/Peak') {
                  di.data.label = avgCapacity.toString() + ' / ' + a[1].peakOccupancy;
                } else if (label === 'Sound')
                  di.data.label = Math.ceil(
                    a[1].dbs
                  ).toString();
                else if (label === 'Light')
                  di.data.label = Math.ceil(
                    a[1].lux
                  ).toString();
                else if (label === 'Temperature') {
                  const temp = Math.ceil(this.tempInF ? celsiusToFahrenheit(a[1].temp) : a[1].temp);
                  di.data.label = temp.toString();
                } else if (label === 'Humidity')
                  di.data.label = Math.ceil(
                    a[1].humidity
                  ).toString();
              }
            });
          }
        });
      }
    }
    this.applyFilters();
  }

  applyFilters(): void {
    this.redrawOriginalLayers();
    const len = this.count;
    for (let i = 0; i < len; i++) {
      let layersToRemove = [];
      this.layersData[i].forEach((l: any) => {
        if (this.selectedAmenities && this.selectedAmenities.length > 0) {
          let foundAMCounter = 0;
          this.selectedAmenities.forEach((am) => {
            l.data.amenities && l.data.amenities.forEach((a) => {
              if (a.AmenityId == am) {
                foundAMCounter++;
              }
            });
          });
          if (foundAMCounter != this.selectedAmenities.length) {
            layersToRemove.push(l.data.AreaId);
          }
        }
        if (this.selectedAreaTypes && this.selectedAreaTypes.length > 0) {
          let foundARCounter = 0;
          this.selectedAreaTypes.forEach((ar) => {
            if (l.data.AreaTypeId == ar) {
              foundARCounter++;
            }
          });
          if (foundARCounter < 1) {
            layersToRemove.push(l.data.AreaId);
          }
        }
      });
      if (layersToRemove.length > 0) {
        layersToRemove = layersToRemove.filter((elem, index, self) => {
          return index === self.indexOf(elem);
        });
        const map = this.maps[i];
        const mapLayers = [...map.getLayers().getArray()];
        mapLayers.forEach((layer) => {
          if (layer instanceof Vector) {
            layersToRemove.forEach((r) => {
              layer
                .getSource()
                .removeFeature(layer.getSource().getFeatureById(r));
            });
          }
        });
      }
    }
  }

  deleteFloorData(i: number): void {
    if (this.selectedFloors.length > 0) {
      const floorId = this.floorIds[i];
      this.selectedFloors.forEach((floor, index) => {
        if (floorId === floor.floorId) {
          this.selectedFloors.splice(index, 1);
        }
      });
    }
    this.floorsData.splice(i, 1);
    if (this.floorsData.length > 0) {
      this.selectedAmenities = [];
      this.selectedAreaTypes = [];
      this.onSearch();
    } else {
      this.loadMap = false;
      this.updateSelectedFloors([]);
    }
  }

  setUnitOfTemp(tempInF: boolean): void {
    this.tempInF = tempInF;
  }

  getSystemColor(value: number): any {

    const h = this.highlightByList.find((h) => h.value === TIME_USED);
    let color = '#9df2f2';
    h.rangesArray.forEach((r, i) => {
      if (i == 0 && value < r[0] + 1) {
        color = h.colors[i];
      } else if (i == h.rangesArray.length - 1 && value >= r[0]) {
        color = h.colors[i];
      } else if (value >= r[0] && value <= r[1]) {
        color = h.colors[i];
      }
    });
    return color;
  }

}
