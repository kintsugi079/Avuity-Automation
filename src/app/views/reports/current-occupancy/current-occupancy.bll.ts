import { Injectable, Injector } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { PopoverController } from '@ionic/angular';
import Map from 'ol/Map';
import Vector from 'ol/layer/Vector';
import { BehaviorSubject, Subject, finalize, take } from 'rxjs';
import { MapService } from '../../../services/map/map.service';
import { celsiusToFahrenheit } from '../../../utils/utils';
import { BaseReportBll } from '../base.report.bll';
import { AreaDetailComponent } from './area-detail/area-detail.component';
import { area, layer, mapData } from './current-occupancy.model';

@Injectable()
export class CurrentOccupancyBll extends BaseReportBll {

  location: string;

  building: string;

  floor: string;

  assets: any;

  isOccupancyLoading: boolean;

  loadMap: boolean;

  floorOccupancy: number = 0;

  lastUpdateTime: string = '';

  highlightBy = new FormControl('occupancy');

  readonly highlightByList: { [key: string]: string }[] = [
    { label: 'Current Occupancy', value: 'occupancy' },
    { label: 'Temperature', value: 'temp' }
  ];

  legendList: {} = { unit: '˚F', range: ['<=68', '69-72', '73-76', '>=77'] };

  tempInF: boolean = true;

  private map: Map;

  private layers: layer[];

  private colors: [];

  private floorId: string; // data requested with this floorId 

  private allBuildings: any[];

  allFloors: any[];

  private form: FormGroup;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private busySubject = new BehaviorSubject<boolean>(false);

  private assetsSubject = new Subject<void>();
  assetsLoaded$ = this.assetsSubject.asObservable();

  get busy(): boolean {
    return this.busySubject.getValue();
  }

  get canRefresh(): boolean {
    return !this.isDestroyed && !this.busy && !!this.floorId && !!this.map && !!this.layers;
  }

  constructor(
    injector: Injector,
    private mapService: MapService,
    private popoverController: PopoverController
  ) {
    super(injector);
    this.init();
  }

  private init(): void {
    this.storage.getUser().then(res => {
      this.tempInF = res?.unitOfTempInF == '1';
      if (this.tempInF) {
        this.legendList = { unit: '˚F', range: ['<=68', '69-72', '73-76', '>=77'] };
        this.highlightByList[1].label = 'Temperature (˚F)';
      } else {
        this.legendList = { unit: '˚C', range: ['<=20', '21-22', '23-24', '>=25'] };
        this.highlightByList[1].label = 'Temperature (˚C)';
      }
    });
  }

  protected onDestroy(): void {
    if (this.map) {
      this.map.dispose();
    }
    super.onDestroy();
  }

  setForm(form: FormGroup): void {
    this.form = form;
  }

  private getMapData(floorId: string): void {
    this.busySubject.next(true);
    const uatMode = this.form?.get('uatMode')?.value ? 1 : 0;
    const url = `map/sensor-data?floorId=${floorId}&uatMode=${uatMode}&with_line_counter_sensor=2`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (data: mapData) => {
          if (this.isDestroyed) {
            return;
          }
          this.layers = data.layers.map((raw) => {
            return {
              data: raw,
              isSensor: 0,
              color: null,
              waiting: null,
              occupancy: null
            };
          });

          this.map = this.mapService.generateMap(data.map, 'current-occupancy-map');

          this.map.getLayers().extend([this.mapService.createFeatures(this.layers, this.labelFn)]);

          this.map.getViewport().addEventListener('click', (e) => {
            this.map.forEachFeatureAtPixel(
              this.map.getEventPixel(e), (feature, _layer) => {
                data.areas.forEach((a: area) => {
                  if (a.AreaId == feature.getProperties().id) {
                    this.layers.forEach((l: layer) => {
                      if (a.AreaId == l.data.AreaId) {
                        this.popupInfo(l, e);
                      }
                    })
                  }
                });
              });
          });

          this.getOccupancyLayers(floorId);
          this.loadMap = true;
          this.storage.getHighlightBy().then(((highlightBy: string) => {
            if (highlightBy) {
              this.highlightBy.setValue(highlightBy);
            }
          }));
        },
        error: (error: any) => {
          this.busySubject.next(false);
          switch (error.error?.statusCode) {
            case 404:
              this.toast.presentToast(error.error?.message);
              this.storage.saveBuildingFloor(null);
              break;
            default:
              this.toast.presentToast('Errors.Issue-connecting-to-server');
              break;
          }
        }
      }));
  }

  private labelFn = (l: any): string => {
    const highlight = this.highlightBy.value;
    if (highlight == 'occupancy') {
      return l.data.areaName;
    } else {
      const temp = l.temperature;
      if (!temp) {
        return temp;
      }
      if (temp == 'Not available') {
        return 'NA';
      }
      const t = parseInt(temp);
      return `${this.tempInF ? celsiusToFahrenheit(t) : t}`;
    }
  }

  private getOccupancyLayers(floorId: string, refresh?: boolean): void {
    this.isOccupancyLoading = refresh;
    this.lastUpdateTime = this.moment().format('hh:mm A')
    this.busySubject.next(true);
    const uatMode = this.form?.get('uatMode')?.value ? 1 : 0;
    const url = `map/get-area-colors?floorId=${floorId}&include_booking_data=0&uatMode=${uatMode}`;
    // Assign Colors Based on Logged In User
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => {
        this.busySubject.next(false);
        this.isOccupancyLoading = false;
      }))
      .subscribe((areas: any) => {
        if (this.isDestroyed || !this.layers) {
          return;
        }
        this.colors = areas.colors;
        this.floorOccupancy = areas.colors['floorOccupancy'];
        this.onHighlight();
      }));
  }

  refreshMap(): void {
    if (!this.canRefresh) {
      return;
    }
    this.getOccupancyLayers(this.floorId, true);
  }

  private clearMap(): void {
    const map = this.map;
    if (!map) return;
    const mapLayers = [...map.getLayers().getArray()];
    mapLayers.forEach(layer => {
      map.removeLayer(layer);
    });
    map.setTarget(null);
    map.dispose();
    this.map = null;
  }

  getAssets(): void {
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=0&with_line_counter_sensor=0&only_xovis_sensor=0';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe((res) => {
        if (this.isDestroyed) {
          return;
        }
        const assets = { locations: [], buildings: [], floors: [] };
        assets.locations = res.data.map((x: any) => {
          return {
            locationId: x.locationId,
            locationName: x.locationName
          }
        });

        assets.buildings = res.data.map((x: any) => {
          return {
            locationId: x.locationId,
            buildingId: x.buildingId,
            buildingName: x.buildingName
          }
        });

        assets.floors = res.data.map((x: any) => {
          return {
            locationId: x.locationId,
            buildingId: x.buildingId,
            floorId: x.floorId,
            floorName: x.floorName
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
          assets.buildings = assets.buildings.filter((building) => { return (building.locationId === this.location) });
        }

        if (this.building) {
          assets.floors = assets.floors.filter((floor) => { return (floor.buildingId === this.building) });
        }

        this.assets = assets;
        this.assetsSubject.next();
      }));
  }

  onLocationChanged(event: any): void {
    this.location = event.detail.value;
    this.assets.buildings = this.allBuildings.filter((val) => val.locationId === this.location);
    this.building = null;
    this.floor = null;
    this.form.controls['buildingId'].setValue(null);
    this.form.controls['floorId'].setValue(null);
  }

  onBuildingChanged(event: any): void {
    this.building = event.detail.value;
    if (this.building) {
      this.assets.floors = this.allFloors.filter((floor) => { return (floor.buildingId === this.building) });
      this.floor = null;
      this.form.controls['floorId'].setValue(null);
    }
  }

  onFloorChanged(event: any): void {
    this.floor = event.detail.value;
  }

  onSearch(): void {
    if (this.floor) {
      this.floorId = String(this.floor);
      if (this.map) {
        this.clearMap();
      }
      this.getMapData(this.floor);
    }
  }

  onRefresh(): void {
    this.refreshMap();
  }

  async popupInfo(layer: layer, event: Event) {
    const popover = await this.popoverController.create({
      component: AreaDetailComponent,
      cssClass: 'popover-current-occupancy',
      backdropDismiss: true,
      event: event,
      translucent: true,
      side: 'right',
      alignment: 'center',
      reference: 'event',
      componentProps: {
        layer,
        tempInF: this.tempInF
      }
    });
    return await popover.present();
  }

  onHighlight(): void {
    const highlight = this.highlightBy.value;
    this.storage.saveHighlightBy(highlight);
    if (this.colors) {
      const areaIds = Object.keys(this.colors);
      const layers = this.layers.entries();
      for (let [_i, l] of layers) {
        areaIds.forEach((x: string) => {
          if (l.data.areaName === x) {
            const c = this.colors[x];
            l.waiting = c.waiting;
            l.occupancy = c.occupancy;
            l.temperature = c.temperature;
            l.humidity = c.humidity;
            l.sound = c.sound;
            l.light = c.light;
            l.sensorStatus = c.sensorStatus;
            l.sensorStatusMessage = c.sensorStatusMessage;

            if (highlight == 'occupancy') {
              if (l.data.is_sensor_down == 1) {
                l.color = -2; // grey
              }
              else if (l.sensorStatus == 16 || l.sensorStatus == 36) {
                l.color = 6; // vanilla
              }
              else if (l.occupancy == 0) {
                l.color = 0; // green
              }
              else if (l.occupancy > 0) {
                l.color = 2; // red
              }
            } else if (this.tempInF) {

              if (l.temperature == 'Not available') {
                l.color = -2; // grey
                return;
              }

              const t = parseInt(l.temperature);
              const tm = celsiusToFahrenheit(t);
              if (tm <= 68) {
                l.color = 9; //Blue
              } else if (tm > 68 && tm < 73) {
                l.color = 0; //Green 
              } else if (tm >= 73 && tm < 77) {
                l.color = 1; // Yellow
              } else if (tm >= 77) {
                l.color = 2; // red
              }
            } else {
              if (l.temperature == 'Not available') {
                l.color = -2; // grey
                return;
              }

              const tm = parseInt(l.temperature);
              if (tm <= 20) {
                l.color = 9; //Blue
              } else if (tm >= 21 && tm <= 22) {
                l.color = 0; //Green 
              } else if (tm >= 23 && tm <= 24) {
                l.color = 1; // Yellow
              } else if (tm >= 25) {
                l.color = 2; // red
              }
            }
          }
        });
      }

      this.redrawOriginalLayers();
    }
  }

  private redrawOriginalLayers(): void {
    if (!this.map || !this.layers) return;
    const layers = [...this.map.getLayers().getArray()];
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        this.map.removeLayer(layer);
      }
    });
    const features = [this.mapService.createFeatures(this.layers, this.labelFn)];
    this.map.getLayers().extend(features);
  }

}
