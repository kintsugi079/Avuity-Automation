import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import {
  Network,
  QueryParams,
  Sensor,
  SensorType,
  SensorVM,
  SensorsResponse
} from './sensors.model';

interface IsMonitored {
  key: string;
  value: string;
}

interface IsMapped {
  key: string;
  value: string;
}

interface Battery {
  key: string;
  value: string;
}

interface Channel {
  key: string;
  value: string;
}

interface Power {
  key: string;
  value: string;
}

@Injectable()
export class SensorsBll extends BaseBll {

  sensorVM: SensorVM[]; // all data

  allowedLocations: string[] = [];

  exporting: boolean;

  networks: Network[] = [];

  filteredSensorTypes: SensorType[] = []; // Array to store key-value pairs

  sensorTypes: SensorType[] = []; // Array to store key-value pairs

  isMonitored: IsMonitored[] = [];

  selectedMonitor: any;

  isMapped: IsMapped[] = [];

  selectedMap: any;

  battery: Battery[] = [];

  selectedBatteryValue: any;

  quantizationOptions: { key: string, value: string }[] = [];

  debugMode: { key: string, value: string }[] = [];

  batteryOptions: { key: string, value: string }[] = [];

  areaOptions: { key: string, value: string }[] = [];

  departmentOptions: { key: string, value: string }[] = [];

  sensorMode: { key: string, value: string }[] = [];

  issues: any[] = [];

  channels: Channel[] = [];

  powers: Power[] = [];

  private issuesSubject = new Subject<any>();
  public issues$ = this.issuesSubject.asObservable();

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private sensorsSubject = new Subject<SensorsResponse>();
  public sensors$ = this.sensorsSubject.asObservable();

  private networksSubject = new Subject<Network[]>();
  public networks$ = this.networksSubject.asObservable();

  private sensorTypesSubject = new Subject<SensorType[]>();
  public sensorTypes$ = this.sensorTypesSubject.asObservable();

  private channelsSubject = new Subject<Channel[]>();
  public channels$ = this.channelsSubject.asObservable();

  private powersSubject = new Subject<Power[]>();
  public powers$ = this.powersSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadSensors(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('sensor?', params);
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
          this.sensorsSubject.next({ response, isExport });
        },
        error: this.errorFn
      }), isExport ? 'sensorsExportSub' : 'sensorsSub');
  }

  loadAssets(networkId?: string, sensorId?: string, callback?: () => void): void {
    this.loadingSubject.next(true);
    let url: string = 'sensor/assets';
    let queryParams: string[] = [];

    if (networkId) {
      queryParams.push(`NetworkId=${networkId}`);
    }
    if (sensorId) {
      queryParams.push(`SensorId=${sensorId}`);
    }

    if (queryParams.length > 0) {
      url += `?${queryParams.join('&')}`;
    }

    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }

          // Existing processing code...
          const networks: Network[] = res?.items?.networks || [];
          this.networks.push(...networks);
          this.networksSubject.next(this.networks);

          const sensorTypes: SensorType[] = res?.items?.sensorTypes || [];
          this.sensorTypes = sensorTypes;

          this.filteredSensorTypes = sensorTypes.filter(option =>
            ['VUAI_SENSOR', 'MONNIT_PIR', 'OCCUPANCY_SENSOR', 'XOVIS_SENSOR', 'MS_PIR'].includes(option.sensorTypeName)
          );

          this.sensorTypesSubject.next(sensorTypes);
          const isMonitored = res?.items?.isMonitored || {};
          this.isMonitored = Object.entries(isMonitored).map(([key, value]) => ({ key, value: String(value) }));
          this.isMonitored.unshift({ key: '', value: 'Select' });

          const isMapped = res?.items?.isMapped || {};
          this.isMapped = Object.entries(isMapped).map(([key, value]) => ({ key, value: String(value) }));
          this.isMapped.unshift({ key: '', value: 'Select' });

          const battery = res?.items?.battery || {};
          this.battery = Object.entries(battery).map(([key, value]) => ({ key, value: String(value) }));
          this.battery.unshift({ key: '', value: 'Select' });

          if (networkId) {
            this.areaOptions = res?.items?.areas.map(area => ({
              key: area.AreaId,
              value: area.areaName
            }));
          }

          if (sensorId) {
            this.departmentOptions = res?.items?.departments.map(department => ({
              key: department.DepartmentId,
              value: department.departmentName
            }));

            const issues = res?.items?.issues || {};
            this.issues = issues;
            this.issuesSubject.next(this.issues);

            this.batteryOptions = res?.items?.batteryTypes.map(battery => ({
              key: battery.BatteryTypeId,
              value: battery.name
            }));

            this.sensorMode = res?.items?.mode.map(mode => ({
              key: mode.mode.toString(),
              value: mode.modeName
            }));

            this.debugMode = res?.items?.debugMode.map((item: any) => ({
              key: item.lvl.toString(),
              value: item.lvl
            }));

            const quantizationArr = res?.items?.quantizationArr || {};
            this.quantizationOptions = Object.keys(quantizationArr).map(key => ({
              key,
              value: quantizationArr[key]
            }));

            const channels = res?.items?.channels || {};
            this.channels = Object.entries(channels).map(([key, value]) => ({ key, value: String(value) }));
            this.channelsSubject.next(this.channels);

            const powers = res?.items?.powers || {};
            this.powers = Object.entries(powers).map(([key, value]) => ({ key, value: String(value) }));
            this.powersSubject.next(this.powers);
          }

          // Call the callback function if provided
          if (callback) {
            callback();
          }
        },
        error: this.errorFn
      }), 'loadAssetsSub');
  }

  deleteSensor(sensor: Sensor, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'sensor/delete';
    const formData = new FormData();
    formData.append('SensorId', sensor.SensorId);
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
      }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          if (onDelete) {
            onDelete();
          }
        },
        error: this.errorFn
      }), 'deleteSensorSub');
  }

}
