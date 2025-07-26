import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { DownSensorsResponse, QueryParams, SensorType } from './down-sensors.model';

@Injectable()
export class DownSensorsBll extends BaseBll {

  allowedLocations: string[] = [];

  exporting: boolean;

  sensorTypes: SensorType[] = [{ sensorTypeName: 'Select Type' }];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private areasSubject = new Subject<DownSensorsResponse>();
  public areas$ = this.areasSubject.asObservable();


  private sensorTypesSubject = new Subject<SensorType[]>();
  public sensorTypes$ = this.sensorTypesSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadDownSensors(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('sensor/down-sensors?', params);
    const isExport = params.is_export == 1;
    if (isExport) {
      this.exporting = true;
    }
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
        if (isExport) {
          this.exporting = false;
        }
      }))
      .subscribe({
        next: (response: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.areasSubject.next({ response, isExport });
        },
        error: this.errorFn
      }), isExport ? 'areasExportSub' : 'areasSub');
  }

  loadSensorTypes(): void {
    this.loadingSubject.next(true);
    const url: string = 'sensor/sensor-types';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const sensorTypes: SensorType[] = res?.items || [];
          this.sensorTypes.push(...sensorTypes);
          this.sensorTypesSubject.next(this.sensorTypes);
        },
        error: this.errorFn
      }));
  }
}
