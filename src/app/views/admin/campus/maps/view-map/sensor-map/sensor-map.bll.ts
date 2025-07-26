import { Injectable, Injector } from '@angular/core';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../../../../commons/base.bll';
import {
  Area,
  FloorData,
  Gateway,
  LayerContext,
  LayerData,
  Sensor
} from '../map.model';

@Injectable()
export class SensorMapBll extends BaseBll {

  floorData: FloorData = {};

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadFloorData(floorId: string, ctx?: LayerContext, layer?: LayerData): void {

    if (!ctx) ctx = LayerContext.Sensor;

    if (ctx == LayerContext.Gateway && this.floorData.gateways) {
      return;
    } else if (ctx == LayerContext.Sensor && this.floorData.sensors) {
      return;
    }

    this.loadingSubject.next(true);
    const url: string = `map/floor-data?FloorId=${floorId}&layerType=${ctx}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items = res.items;

          if (ctx == LayerContext.Gateway) {
            const gateways: Gateway[] = items.gateways || [];
            if (layer?.GatewayId) {
              gateways.push({ GatewayId: layer.GatewayId });
            }
            this.floorData.gateways = gateways.sort(
              (a, b) => (a.GatewayId || '').localeCompare(b.GatewayId)
            );
            return;
          }

          const areas: Area[] = items.areas || [];
          const sensors: Sensor[] = items.sensors || [];
          if (layer?.SensorId) {
            const sensor: Sensor = {
              SensorId: layer.SensorId,
              sensorName: layer.sensorName,
              SensorTypeName: layer.SensorTypeName
            };
            sensors.push(sensor);
          }

          this.floorData.areas = areas.sort(
            (a, b) => (a.areaName || '').localeCompare(b.areaName)
          );
          this.floorData.sensors = sensors.sort(
            (a, b) => (a.SensorId || '').localeCompare(b.SensorId)
          );

        },
        error: this.errorFn
      }), 'floorDataSub');
  }
}