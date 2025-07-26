import { Injectable, Injector } from '@angular/core';
import { FormControl } from '@angular/forms';
import Map from 'ol/Map';
import Vector from 'ol/layer/Vector';
import { BehaviorSubject, Subject, finalize, take } from 'rxjs';
import { MapService } from '../../services/map/map.service';
import { Option } from '../../views/shared/models/options';
import { BaseReportBll } from '../reports/base.report.bll';
import { Area, Layer, LayerData, MapConfig, MapData, WayfinderConfig } from './current-occupancy-map.model';

@Injectable()
export class CurrentOccupancyMapBll extends BaseReportBll {

  areaTypeControl = new FormControl([]);

  building: string;

  floor: string;

  assets: any;

  private map: Map;

  layers: Layer[]; 

  private colors: any[]; 

  areas: Area[]; 

  private floorId: string;

  allFloors: any[];

  filter: any = {area:'', capacity:'', amenities: [], areaType: null };

  private busySubject = new BehaviorSubject<boolean>(false);

  private layersSubject = new BehaviorSubject<LayerData[]>([]);
  public layers$ = this.layersSubject.asObservable();


  get busy(): boolean {
    return this.busySubject.getValue();
  }

  get canRefresh(): boolean {
    return !this.isDestroyed && !this.busy && !!this.floorId && !!this.map && !!this.layers;
  }

  constructor(
    injector: Injector,
    private mapService: MapService
  ) {
    super(injector);
  }

  protected onDestroy(): void {
    if (this.map) {
      this.map.dispose();
    }
    super.onDestroy();
  }

  loadWayfinderConfig(mapId: string): Promise<WayfinderConfig> {
    return new Promise((resolve, reject) => {
      const url: string = `way-finder/way-finders-without-auth?MapId=${mapId}`;
      this.addSubscription(
        this.api.get(url)
          .pipe(take(1), finalize(() => {}))
          .subscribe({
            next: (res: any) => {
              if (this.isDestroyed) {
                reject(new Error('Operation cancelled: component destroyed.'));
                return;
              }
              const items = (res?.items || []);
              const config = items[0];
              resolve(config);
            },
            error: (error) => {
              reject(error);
              this.errorFn(error);
            }
          }), 'configDetailSub');
    });
  }
  
  async loadMapDetail(mapId: string): Promise<MapConfig> {
    // Clear existing map before creating new one
    this.clearMap();

    const url: string = `way-finder/map?MapId=${mapId}`;
    return new Promise((resolve, reject) => {
      this.addSubscription(
        this.api.get(url)
          .pipe(take(1), finalize(() => {}))
          .subscribe({
            next: (res: any) => {
              if (this.isDestroyed) {
                reject(new Error('Operation cancelled: component destroyed.'));
                return;
              }
              let layers = (res?.areaLayers || []);
              layers.forEach(layer => {
                layer.AreaTypeId = layer.areaTypeName;
              });
              layers = layers.filter(layer => layer.isTrafficArea === '0');
              layers = layers.filter((layer, index, self) => 
                index === self.findIndex(t => t.AreaId === layer.AreaId)
              );

              this.layers = layers.map((raw) => {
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

              const items = (res?.items || []);
              const map = items[0];

              this.map = this.mapService.generateMap(map, 'current-occupancy-map');

              this.map.getLayers().extend([this.mapService.createFeatures(this.layers, this.labelFn)]);

              // Zoom to fit the viewport with a delay
              setTimeout(() => {
                const extent = this.map.getView().calculateExtent(this.map.getSize());
                this.map.getView().fit(extent, {
                  padding: [0, 0, 0, 0], // Add some padding around the features
                  duration: 500 // Animation duration in milliseconds
                });
              }, 1000); // Delay in milliseconds

              this.getAreaColors(map.FloorId);
              this.floorId = map.FloorId;
              resolve(map);
            },
            error: (error) => {
              reject(error);
            }
          }), 'configMapDetailSub');
    });
  }

  private labelFn = (l: any): string => {
      return l.data.areaName;
  }

  private getAreaColors(floorId: string): void {
    this.busySubject.next(true);
    const url = `way-finder/get-area-colors?floorId=${floorId}&include_booking_data=1`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => {
        this.busySubject.next(false);
      }))
      .subscribe((areas: any) => {
        if (this.isDestroyed || !this.layers) {
          return;
        }
        this.colors = areas.colors;
        this.drawAreasOnMap();
      }));
  }

  drawAreasOnMap(): void {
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

            if(l.occupancy == 0) {
              l.color = 0; // green
            }else if (l.occupancy > 0) {
              l.color = 2; // red
            }
          }
        });
      }

      this.redrawOriginalLayers();
      this.applyFilters();
    }
  }

  refreshMap(): void {
    if (!this.canRefresh) {
      return;
    }
    this.getAreaColors(this.floorId);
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

  clearInput(event, prop): void{
    this.filter[prop] = prop=='amenities' ? [] : null;
    event.stopPropagation();
    this.redrawOriginalLayers();
    this.applyFilters();
  }

  applyFilters() {
    this.redrawOriginalLayers();
    let area = this.filter.area;
    let capacity = this.filter.capacity;
    let amenities = this.filter.amenities;
    let areaType = this.filter.areaType;
    let layersToRemove = [];
    this.layers.forEach(l => {
      if (area) {
        if (l.data.areaName!=area) {
          layersToRemove.push(l.data.AreaId);
        }
      }

      if (capacity) {
        if (capacity === '16+') {
          if (+l.data.capacity < 16)
            layersToRemove.push(l.data.AreaId)
        } else {
          var lowerCap = +capacity.split('-')[0];
          var upperCap = +capacity.split('-')[1];
          if (+l.data.capacity < lowerCap || +l.data.capacity > upperCap) {
            layersToRemove.push(l.data.AreaId);
          }
        }
      }

      if (amenities && amenities.length>0) {
        if (!l.data.amenities || !amenities.every(a => l.data.amenities.find(i=>i.AmenityId.toString()==a))) {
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

  private removeLayers(layersToRemove) {
    if (layersToRemove.length > 0) {
      layersToRemove = layersToRemove.filter((elem, index, self) => {
        return index === self.indexOf(elem);
      });
      const mapLayers = [...this.map.getLayers().getArray()];
      mapLayers.forEach(layer => {
        if (layer instanceof Vector) {
          layersToRemove.forEach(r => {
            layer.getSource().removeFeature(layer.getSource().getFeatureById(r));
          });
        }
      });
    }
  }

  
}
