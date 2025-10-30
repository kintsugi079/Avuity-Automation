import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import Map from 'ol/Map';
import Vector from 'ol/layer/Vector';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { MapService } from '../../services/map/map.service';
import { Area, Layer, LayerData, MapConfig, WayfinderConfig } from './current-occupancy-map.model';

@Injectable()
export class CurrentOccupancyMapBll extends BaseBll {

  private map: Map;

  private layers: Layer[];

  private colors: any[];

  notFound: boolean;

  mapConfig: MapConfig;

  areas: Area[];

  filter: any = {
    area: '',
    capacity: '',
    amenities: [],
    areaType: null
  };

  get floorId(): string | undefined {
    return this.mapConfig?.FloorId;
  }

  get canRefresh(): boolean {
    return !this.isDestroyed && !!this.floorId && !!this.map;
  }

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private busySubject = new Subject<boolean>();
  busy$ = this.busySubject.asObservable();

  private layersSubject = new Subject<LayerData[]>();
  layers$ = this.layersSubject.asObservable();

  private configSubject = new Subject<WayfinderConfig>();
  config$ = this.configSubject.asObservable();

  constructor(
    injector: Injector,
    private mapService: MapService
  ) {
    super(injector);
  }

  protected onDestroy(): void {
    this.clearMap();
    super.onDestroy();
  }

  loadConfig(mapId: string): void {
    this.loadingSubject.next(true);
    const url: string = `way-finder/way-finders-without-auth?MapId=${mapId}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items = res?.items || [];
            const config = items[0];
            this.configSubject.next(config);
          },
          error: this.errorFn
        }), 'configSub');
  }

  loadMapDetail(mapId: string): void {

    delete this.notFound;

    // Clear existing map before creating new one
    this.clearMap();

    this.loadingSubject.next(true);
    const url: string = `way-finder/map?MapId=${mapId}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }

            const items = res?.items || [];
            const map = items[0];

            if (!map) {
              this.notFound = true;
              this.busySubject.next(false);
              this.loadingSubject.next(false);
              return;
            }

            this.mapConfig = map;

            let layers = res?.areaLayers || [];
            layers.forEach((layer: any) => {
              layer.AreaTypeId = layer.areaTypeName;
            });
            layers = layers.filter((layer: any) => layer.isTrafficArea == '0');
            layers = layers.filter((layer: any, index: number, self: any) =>
              index === self.findIndex((t: any) => t.AreaId == layer.AreaId)
            );

            this.layers = layers.map((raw: any) => {
              return {
                data: raw,
                isSensor: 0,
                color: null,
                waiting: null,
                occupancy: null
              };
            });

            this.areas = layers;

            this.layersSubject.next(layers);

            this.map = this.mapService.generateMap(map, 'current-occupancy-map');
            // const features = [this.mapService.createFeatures(this.layers, this.labelFn)];
            // this.map.getLayers().extend(features);

            // Zoom to fit the viewport with a delay
            // const to = setTimeout(() => {
            //   clearTimeout(to);
            //   const extent = this.map.getView().calculateExtent(this.map.getSize());
            //   this.map.getView().fit(extent, {
            //     padding: [0, 0, 0, 0], // Add some padding around the features
            //     duration: 500 // Animation duration in milliseconds
            //   });
            // }, 1000); // Delay in milliseconds

            this.loadAreaColors();
          },
          error: (error: any) => {
            switch (error.error?.statusCode) {
              case HttpStatusCode.BadRequest:
                this.toast.presentToast(error.error?.message);
                break;
              case HttpStatusCode.NotFound:
                this.notFound = true;
                break;
              default:
                this.toast.presentToast('There was an issue connecting to server. Please try again.');
                break;
            }
          }
        }), 'mapDetailsSub');
  }

  private labelFn = (l: any): string => {
    return l.data.areaName;
  }

  private loadAreaColors(): void {
    this.busySubject.next(true);
    const url = `way-finder/get-area-colors?floorId=${this.floorId}&include_booking_data=1`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.busySubject.next(false)))
        .subscribe((areas: any) => {
          if (this.isDestroyed || !this.layers) {
            return;
          }
          this.colors = areas.colors;
          this.drawAreasOnMap();
        }), 'areaColorsSub');
  }

  private drawAreasOnMap(): void {
    if (this.colors && this.layers) {
      const areaIds = Object.keys(this.colors);
      const layers = this.layers.entries();
      for (let [_i, l] of layers) {
        areaIds.forEach((x: string) => {
          if (l.data.areaName == x) {
            const c = this.colors[x];
            l.waiting = c.waiting;
            l.occupancy = c.occupancy;
            l.temperature = c.temperature;
            l.humidity = c.humidity;
            l.sound = c.sound;
            l.light = c.light;
            l.sensorStatus = c.sensorStatus;
            l.sensorStatusMessage = c.sensorStatusMessage;

            if (l.occupancy == 0) {
              l.color = 0; // green
            } else if (l.occupancy > 0) {
              l.color = 2; // red
            }
          }
        });
      }

      this.applyFilters();
    }
  }

  refreshMap(): void {
    if (!this.canRefresh) {
      return;
    }
    if (!this.floorId) {
      return;
    }
    this.loadAreaColors();
  }

  // Reset view to original center and zoom based on map dimensions
  resetView(): void {
    if (!this.map || !this.mapConfig) {
      return;
    }
    const width = Number(this.mapConfig.mapWidth) || 1000;
    const height = Number(this.mapConfig.mapHeight) || 1000;
    const scale = Number(this.mapConfig.mapScale) || 1;
    const extent: [number, number, number, number] = [0, 0, width / scale, height / scale];
    const padding = [20, 20, 20, 20];
    try {
      this.map.updateSize();
      const view = this.map.getView();
      view.setRotation(0);
      view.fit(extent, { padding });
    } catch (_e) {
      // noop
    }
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
    this.layers = null;
    this.colors = null;
    this.areas = null;
  }

  private redrawOriginalLayers(): void {
    if (!this.map || !this.layers) {
      return;
    }
    const layers = [...this.map.getLayers().getArray()];
    layers.forEach(layer => {
      if (layer instanceof Vector) {
        this.map.removeLayer(layer);
      }
    });
    const features = [this.mapService.createFeatures(this.layers, this.labelFn)];
    this.map.getLayers().extend(features);
  }

  clearInput(event: any, prop: string): void {
    this.filter[prop] = prop == 'amenities' ? [] : null;
    this.stopEvent(event);
    this.applyFilters();
  }

  applyFilters(): void {
    if (!this.layers) {
      return;
    }
    this.redrawOriginalLayers();
    const area = this.filter.area;
    const capacity = this.filter.capacity;
    const amenities = this.filter.amenities;
    const areaType = this.filter.areaType;
    const layersToRemove = [];
    this.layers.forEach(l => {
      if (area) {
        if (l.data.areaName != area) {
          layersToRemove.push(l.data.AreaId);
        }
      }

      if (capacity) {
        if (capacity === '16+') {
          if (+l.data.capacity < 16) {
            layersToRemove.push(l.data.AreaId);
          }
        } else {
          const lowerCap = +capacity.split('-')[0];
          const upperCap = +capacity.split('-')[1];
          if (+l.data.capacity < lowerCap || +l.data.capacity > upperCap) {
            layersToRemove.push(l.data.AreaId);
          }
        }
      }

      if (amenities && amenities.length > 0) {
        if (!l.data.amenities || !amenities.every(a => l.data.amenities.find(i => i.AmenityId.toString() == a))) {
          layersToRemove.push(l.data.AreaId);
        }
      }

      if (areaType) {
        if (l.data.AreaTypeId != areaType.value) {
          layersToRemove.push(l.data.AreaId);
        }
      }
    });
    this.removeLayers(layersToRemove);
  }

  private removeLayers(layersToRemove: any[]): void {
    if (layersToRemove?.length > 0) {
      layersToRemove = layersToRemove.filter((elem, index, self) => {
        return index === self.indexOf(elem);
      });
      const layers = [...this.map.getLayers().getArray()];
      layers.forEach(layer => {
        if (layer instanceof Vector) {
          layersToRemove.forEach((r: any) => {
            layer.getSource().removeFeature(layer.getSource().getFeatureById(r));
          });
        }
      });
    }
  }

}
