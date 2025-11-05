import { Injectable, Injector } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { pick } from 'lodash';
import Map from 'ol/Map';
import Vector from 'ol/layer/Vector';
import { Observable, Subject, catchError, finalize, forkJoin, take, throwError } from 'rxjs';
import { HeatMapService } from '../../../services/heat-map/heatmap.service';
import { BaseReportBll } from '../base.report.bll';
import { BookingAreaDetailsComponent } from './booking-heat-map-area/booking-area-details.component';
import { data, sensorAssets } from './booking-heatmap.model';

export const DAYS_BOOKED = 'Days Booked';

export const HOURS_BOOKED = 'Hours Booked';

@Injectable()
export class BookingHeatMapBll extends BaseReportBll {

  location: string;

  building: string;

  selectedFloors: string[] = [];

  selectedAmenities: any[] = [];

  selectedArea: any;

  assets: any;

  floorsData: any[] = [];

  amenities: any[] = [];

  loadMap: boolean = false;

  floorsToggle: boolean = false;

  isPopoverOpen: boolean = false;

  private allBuildings: any[];

  private allFloors: any[];

  private totalTime: number;

  private totalDays: number;

  private layersAmenities: string[] = [];

  private readonly layersData = [];

  private readonly maps: Map[] = [];

  private heatMapItems: any[];

  private params: any = {};

  private fullScreenStatus: boolean = false;

  private preventOnChange: boolean = false

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private responseLoadingSubject = new Subject<boolean>();
  public isResponseLoading$ = this.responseLoadingSubject.asObservable();

  private get floorIds(): string[] {
    return this.floorsData.map((x: any) => x.floorId);
  }

  get floors(): any[] {
    return this.params.floorsData;
  }

  get count(): number {
    return this.layersData.length;
  }

  get canSearch(): boolean {
    return this.floorsData.length > 0 && this.weekdays.length > 0 && !this.dateError && !this.timeError;
  }

  constructor(
    injector: Injector,
    private mapService: HeatMapService,
    private popoverController: PopoverController
  ) {
    super(injector);
    this.storage.getReportsWeekdays().then(((weekdays: string[]) => {
      if (weekdays) {
        this.weekdays = weekdays;
      }
    }));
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

  private copyParams(): void {
    const url = this.getReportUrl();
    const params = pick(this, ['floorsData', 'floorIds']);
    params.reportUrl = url;
    this.params = params;
    Object.freeze(params);
  }

  onSearch(): void {
    this.responseLoadingSubject.next(true);
    this.loadMap = false;
    this.copyParams();
    this.clearMaps();
    const floorIds: string[] = this.params.floorIds;
    const length = floorIds.length;
    const batch = [];
    for (let i = 0; i < length; i++) {
      const url: string = `map/wkstn-data?floorId=${floorIds[i]}`;
      const o = this.api.get(url);
      batch.push(o);
    }
    this.loadMapsData(batch);
    this.loadAmenities(floorIds);
    this.storeParams();
  }

  private storeParams(): void {
    this.storage.saveReportsWeekdays(this.weekdays);
    this.storage.saveReportsData({ location: this.location, building: this.building });
  }

  private getReportUrl(): string {
    const startDate = this.moment(this.dateRange.from).format('YYYY-MM-DD');
    const endDate = this.moment(this.dateRange.to).format('YYYY-MM-DD');
    const startTime = this.moment(this.startTime, 'hh:mm a').format('hh:mm a');
    const endTime = this.moment(this.endTime, 'hh:mm a').format('hh:mm a');
    let url: string = `report-hoteling-heat-map?startDate=${startDate}&endDate=${endDate}`;
    url = `${url}&startTime=${startTime}&endTime=${endTime}`;
    url = `${url}&weekdays[]=${this.weekdays.join('&weekdays[]=')}`;
    url = `${url}&floorIds[]=${this.floorIds.join('&floorIds[]=')}`;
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

  private loadAmenities(floorIds: string[]): void {
    this.loadingSubject.next(true);
    const url: string = `assets/amenities-v2?floorIds[]=${floorIds.join('&floorIds[]=')}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.loadMap = true;
          this.amenities = res?.data || [];
          const idsToRemove = [];
          if (this.selectedAmenities) {
            this.selectedAmenities.forEach((id: string) => {
              const sa = this.amenities.find((x: any) => x.AmenityId == id);
              if (!sa) {
                idsToRemove.push(id);
              }
            })
          }
          this.selectedAmenities = this.selectedAmenities.filter(item => !idsToRemove.includes(item));
          if (this.selectedAmenities.length > 0) {
            this.applyAmenitiesFilters();
          }
        },
        error: this.errorFn
      }), 'amenitiesSubscription');
  }

  loadAssets(params: any): void {
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=1&with_line_counter_sensor=0&only_xovis_sensor=0';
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
              locationName: obj.locationName
            }
          });
          assets.buildings = res.data.map((obj) => {
            return {
              locationId: obj.locationId,
              buildingId: obj.buildingId,
              buildingName: obj.buildingName
            }
          });
          assets.floors = res.data.map((obj) => {
            return {
              buildingId: obj.buildingId,
              buildingName: obj.buildingName,
              floorId: obj.floorId,
              floorName: obj.floorName
            }
          });

          assets.locations = assets.locations.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === assets.locations.findIndex(obj => {
              return JSON.stringify(obj) === _thing;
            });
          });

          assets.buildings = assets.buildings.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === assets.buildings.findIndex(obj => {
              return JSON.stringify(obj) === _thing;
            });
          });

          assets.floors = assets.floors.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === assets.floors.findIndex(obj => {
              return JSON.stringify(obj) === _thing;
            });
          });

          this.allBuildings = assets.buildings;
          this.allFloors = assets.floors;

          if (this.location) {
            assets.buildings = assets.buildings.filter((x: any) => x.locationId == this.location);
          }
          if (this.building) {
            assets.floors = assets.floors.filter((x: any) => x.buildingId == this.building);
          }
          this.assets = assets;
          this.handleParams(params);
        },
        error: this.errorFn
      }));
  }

  private handleParams(params: any): void {
    const locationId = params['locationId'];
    if (locationId) {
      this.dateRange.from = params['startDate'];
      this.dateRange.to = params['endDate'];
      const location = this.assets.locations.find((x: any) => x.locationId == locationId);
      if (location) {
        this.location = locationId;
        const buildingId = params['buildingId'];
        const building = this.assets.buildings.find((x: any) => x.buildingId == buildingId);
        if (building) {
          const delay = 100;
          const t1 = setTimeout(() => {
            clearTimeout(t1);
            if (this.isDestroyed) {
              return;
            }
            this.building = buildingId;
            const floorId = params['floorId'];
            const floor = this.assets?.floors?.find((x: any) => x.floorId == floorId);
            if (floor) {
              const t2 = setTimeout(() => {
                clearTimeout(t2);
                if (this.isDestroyed) {
                  return;
                }
                const floors = [floor.floorId];
                this.updateSelectedFloors(floors);
                const t3 = setTimeout(() => {
                  clearTimeout(t3);
                  if (this.isDestroyed) {
                    return;
                  }
                  this.onSearch();
                }, delay);
              }, delay);
            }
          }, delay);
        }
      }
    } else {
      this.storage.getReportsData().then((data: any) => {
        if (!data) {
          return;
        }
        const location = this.assets.locations.find((x: any) => x.locationId == data.location);
        if (!location) {
          return;
        }
        this.location = location.locationId;
        const to = setTimeout(() => {
          clearTimeout(to);
          if (this.isDestroyed) {
            return;
          }
          const building = this.assets.buildings.find((x: any) => x.buildingId == data.building);
          if (building) {
            this.building = building.buildingId;
          }
        }, 200);
      })
    }
  }

  onLocationChanged(): void {
    if (this.allBuildings && this.location) {
      this.assets.buildings = this.allBuildings.filter((x: any) => x.locationId == this.location);
    }
    this.building = null;
    if (this.selectedFloors.length) {
      this.selectedFloors.length = 0;
    }
    this.selectedAmenities = [];
    this.floorsToggle = true;
  }

  onBuildingChanged(): void {
    if (this.allFloors && this.building) {
      this.assets.floors = this.allFloors.filter((x: any) => x.buildingId == this.building);
    } else {
      this.assets.floors = [];
    }
    if (this.floorsData.length && this.building) {
      const floors = this.floorsData.filter((x: any) => x.buildingId == this.building);
      const floorIds = floors.map(x => x.floorId);
      this.updateSelectedFloors(floorIds);
    } else if (this.selectedFloors.length) {
      this.selectedFloors.length = 0;
    }
    this.floorsToggle = false;
  }

  async onFloorsSelected() {
    if (!this.preventOnChange) {
      if (this.floorsData.length < 4) {
        const others = this.floorsData.filter((x: any) => x.buildingId != this.building);
        const end = 4 - others.length;
        let allowed = this.selectedFloors;
        if (allowed.length > end) {
          allowed = this.selectedFloors.slice(0, end);
        }
        const floors: any[] = this.assets.floors.filter((y: any) => allowed.includes(y.floorId));
        this.floorsData = others.concat(floors);
        if (this.floorsData.length == 4) {
          await this.dismissPopover();
          this.showMessage();
        }
      } else {
        await this.dismissPopover();
        this.showMessage();
      }
    } else {
      this.preventOnChange = false;
    }
  }

  private async dismissPopover() {
    const popover = await this.popoverController.getTop();
    if (popover) await popover.dismiss();
  }

  showMessage(): void {
    if (this.floorsData.length == 4) {
      this.toast.presentToast('You can select maximum 4 floors', 2000, 'warn');
    }
  }

  setFullScreenStatus(status: boolean): void {
    this.fullScreenStatus = status;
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
            const res: any = arr[i];
            this.drawMap(res, i);
          }
          this.loadReportHeatmap();
        },
        error: this.errorFn
      }), 'bookingHeatMapSubscription');
  }

  private drawMap(res: any, index: number): void {
    let i = -1;
    const layer = res.layers.map((raw: any) => {
      i++;
      raw.amenities.forEach((x: any) => {
        this.layersAmenities.push(x.AmenityId)
      });
      return {
        data: raw,
        isSensor: 0,
        color: null,
        waiting: null,
        occupancy: null,
        FloorId: res.areas[i]?.FloorId
      };
    });
    this.layersAmenities = [...new Set(this.layersAmenities)];
    if (this.amenities?.length) {
      this.amenities = this.amenities.filter((x: any) => {
        return !!this.layersAmenities.find(id => id == x.AmenityId);
      })
    };
    const id = `heatmap-container${index}`;
    const map = this.mapService.generateMap(res.map, id);
    this.layersData.splice(index, 0, layer);
    this.maps.splice(index, 0, map);

    const features = this.mapService.createFeatures(layer);
    map.getLayers().extend([features]);

    map.getViewport().addEventListener('click', (e: any) => {
      const mapItems = Object.values(this.heatMapItems);
      map.forEachFeatureAtPixel(map.getEventPixel(e), (feature, _layer) => {
        this.selectedArea = {
          areaName: feature.getProperties().areaName,
          totalBookedDays: 0,
          totalBookedTime: 0,
          totalDays: 0,
          totalTime: 0,
          daysBooked: 0,
          hoursBooked: 0
        }
        mapItems.forEach((floor: any) => {
          const entries = Object.entries(floor);
          entries.forEach(async (area: any) => {
            if (feature.getProperties().id == area[0]) {
              const a1 = area[1];
              const totalDaysBooked = a1.totalBookedDays;
              const totalHoursBooked = a1.totalBookedTime;
              const totalTime = parseFloat((this.totalTime / 60).toFixed(1));
              const totalBookedTime = parseFloat(((totalHoursBooked || 0) / 60).toFixed(1));
              const daysBooked = parseFloat(((totalDaysBooked || 0) * 100 / this.totalDays).toFixed(1));
              const hoursBooked = parseFloat((totalBookedTime * 100 / totalTime).toFixed(1));
              const ar = res.areas.filter((a: any) => a.AreaId == a1.AreaId);
              this.selectedArea = {
                areaName: ar[0].areaName,
                totalBookedDays: totalDaysBooked,
                totalBookedTime: totalBookedTime,
                totalDays: this.totalDays,
                totalTime: totalTime,
                daysBooked: daysBooked,
                hoursBooked: hoursBooked
              };
              if (!this.fullScreenStatus) {
                await this.openBookingAreaDetails(e);
              } else {
                this.isPopoverOpen = !this.isPopoverOpen;
              }
            }
          })
        })
      })
    });
  }

  private async openBookingAreaDetails(event: Event) {
    const popover = await this.popoverController.create({
      component: BookingAreaDetailsComponent,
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
    this.addSubscription(this.api.get(this.params.reportUrl)
      .pipe(take(1), finalize(() => this.responseLoadingSubject.next(false)))
      .subscribe({
        next: (res: data) => {
          if (this.isDestroyed) {
            return;
          }
          this.heatMapItems = res.data;
          if (this.selectedAmenities?.length > 0) {
            this.applyAmenitiesFilters();
          }

          this.totalDays = res.totalDays;
          this.totalTime = res.totalTime;
          const dataEntries = Object.entries(res.data);
          const len = this.count;
          for (let i = 0; i < len; i++) {
            const entries = this.layersData[i].entries();
            for (let [index, _val] of entries) {
              const l = this.layersData[i][index];
              dataEntries.forEach((floor) => {
                if (l.FloorId == floor[0]) {
                  const floorEntries = Object.entries(floor[1]);
                  floorEntries.forEach((a: any) => {
                    if (l.data.AreaId.toString() == a[0]) {
                      let totalDaysBooked = a[1].totalBookedDays;
                      let daysBooked = parseFloat(((totalDaysBooked || 0) * 100 / this.totalDays).toFixed(1));
                      l.data.label = Math.ceil(daysBooked || 0).toString() + '%';
                      if (daysBooked < 1) { l.color = 'cyan'; }
                      else if (daysBooked >= 1 && daysBooked <= 25) { l.color = 'blue'; }
                      else if (daysBooked >= 26 && daysBooked <= 50) { l.color = 'green'; }
                      else if (daysBooked >= 50 && daysBooked <= 75) { l.color = 'yellow'; }
                      else if (daysBooked >= 76) { l.color = 'red'; }
                    }
                  });
                }
              });
            }
          }
          this.redrawOriginalLayers();
        },
        error: this.errorFn
      }), 'reportBookinHeatMapSubscription');
  }

  private updateSelectedFloors(floors: any[]): void {
    this.selectedFloors = floors;
  }

  private redrawOriginalLayers(): void {
    const len = this.count;
    for (let i = 0; i < len; i++) {
      const map = this.maps[i];
      const layers = map.getLayers();
      layers.forEach(layer => {
        if (layer instanceof Vector) {
          map.removeLayer(layer);
        }
      });
      const features = this.mapService.createFeatures(this.layersData[i]);
      layers.extend([features]);
    }
  }

  onHighlightChange(highlight: string): void {
    const heatMapItems = Object.entries(this.heatMapItems);
    const len = this.count;
    for (let i = 0; i < len; i++) {
      const entries = this.layersData[i].entries();
      for (let [index, _val] of entries) {
        const l = this.layersData[i][index];
        l.color = 'cyan'
        heatMapItems.forEach((floor) => {
          if (l.FloorId == floor[0]) {
            const floorEntries = Object.entries(floor[1]);
            floorEntries.forEach((a: any) => {
              if (a[0]) {
                const totalDaysBooked = a[1].totalBookedDays;
                const totalHoursBooked = a[1].totalBookedTime;
                const totalTime = parseFloat((this.totalTime / 60).toFixed(1));
                const totalBookedTime = parseFloat(((totalHoursBooked || 0) / 60).toFixed(1));
                const daysBooked = parseFloat(((totalDaysBooked || 0) * 100 / this.totalDays).toFixed(1));
                const hoursBooked = parseFloat((totalBookedTime * 100 / totalTime).toFixed(1));
                if (l.data.AreaId.toString() == a[0]) {
                  if (highlight == DAYS_BOOKED) {
                    if (daysBooked < 1) { l.color = 'cyan'; }
                    else if (daysBooked >= 1 && daysBooked < 26) { l.color = 'blue'; }
                    else if (daysBooked >= 26 && daysBooked < 51) { l.color = 'green'; }
                    else if (daysBooked >= 51 && daysBooked < 76) { l.color = 'yellow'; }
                    else if (daysBooked >= 76) { l.color = 'red'; }
                  }
                  else if (highlight == HOURS_BOOKED) {
                    if (hoursBooked < 1) { l.color = 'cyan'; }
                    else if (hoursBooked >= 1 && hoursBooked < 26) { l.color = 'blue'; }
                    else if (hoursBooked >= 26 && hoursBooked < 51) { l.color = 'green'; }
                    else if (hoursBooked >= 51 && hoursBooked < 76) { l.color = 'yellow'; }
                    else if (hoursBooked >= 76) { l.color = 'red'; }
                  }
                }
              }
            })
          }
        })
      }
    }
    this.redrawOriginalLayers()
  }

  onLabelChange(label: string): void {
    const heatMapItems = Object.entries(this.heatMapItems);
    const len = this.count;
    for (let i = 0; i < len; i++) {
      const entries = this.layersData[i].entries();
      for (let [index, _val] of entries) {
        const l = this.layersData[i][index];
        const d = l.data;
        d.label = '0%';
        heatMapItems.forEach((floor) => {
          if (l.FloorId == floor[0]) {
            const floorEntries = Object.entries(floor[1]);
            floorEntries.forEach((a: any) => {
              const totalDaysBooked = a[1].totalBookedDays;
              const totalHoursBooked = a[1].totalBookedTime;
              const totalTime = parseFloat((this.totalTime / 60).toFixed(1));
              const totalBookedTime = parseFloat(((totalHoursBooked || 0) / 60).toFixed(1));
              const daysBooked = parseFloat(((totalDaysBooked || 0) * 100 / this.totalDays).toFixed(1));
              const hoursBooked = parseFloat((totalBookedTime * 100 / totalTime).toFixed(1));
              if (d.AreaId.toString() == a[0]) {
                if (label == DAYS_BOOKED) {
                  d.label = Math.ceil(daysBooked || 0).toString() + '%';
                } else if (label == HOURS_BOOKED) {
                  d.label = Math.ceil(hoursBooked || 0).toString() + '%';
                }
              }
            })
          }
        });
      }
    }
    this.redrawOriginalLayers();
  }

  applyAmenitiesFilters(): void {
    this.redrawOriginalLayers();
    const len = this.count;
    for (let i = 0; i < len; i++) {
      let layersToRemove = [];
      this.layersData[i].forEach((l: any) => {
        if (this.selectedAmenities?.length > 0) {
          let foundAMCounter = 0;
          this.selectedAmenities.forEach((am: any) => {
            if (l.data.amenities.length > 0) {
              l.data.amenities.forEach((a: any) => {
                if (a.AmenityId == am) {
                  foundAMCounter++;
                }
              });
            }
          });
          if (foundAMCounter < 1) {
            layersToRemove.push(l.data.AreaId);
          }
        }
      });
      if (layersToRemove.length > 0) {
        layersToRemove = layersToRemove.filter((elem, index, self) => {
          return index === self.indexOf(elem);
        });
        const mapLayers = [...this.maps[i].getLayers().getArray()];

        mapLayers.forEach(layer => {
          if (layer instanceof Vector) {
            layersToRemove.forEach((r: any) => {
              layer.getSource().removeFeature(layer.getSource().getFeatureById(r));
            });
          }
        })
      }
    }
  }

  removeSelectedFloor(floor: any): void {
    this.preventOnChange = true;
    const id = floor.floorId;
    this.floorsData = this.floorsData.filter(x => x.floorId != id);
    const floors = this.selectedFloors.filter(x => x != id);
    this.updateSelectedFloors(floors);
  }

  deleteFloorData(i: number, floorId: string): void {
    if (this.selectedFloors.length > 0) {
      const index = this.selectedFloors.indexOf(floorId);
      if (index >= 0) this.selectedFloors.splice(index, 1);
      this.updateSelectedFloors([...this.selectedFloors]);
    }
    this.floorsData.splice(i, 1);
    if (this.floorsData.length > 0) {
      this.selectedAmenities = [];
      this.onSearch();
    } else {
      this.loadMap = false;
    }
  }

}
