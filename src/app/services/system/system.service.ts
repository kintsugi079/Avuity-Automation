import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject, take } from 'rxjs';
import { Destroyer } from '../../commons/destroyer';
import { isValidColor } from '../../utils/forms';
import { inRange, isFloat } from '../../utils/utils';
import { ApiService } from '../api/api.service';
import { StorageService } from '../storage/storage.service';

interface SystemParam {
  name: string;
  value: any;
}

export class NumberParamValue {

  value: number; // Ex. 0, 1, 2

  color: string;

  constructor(value: number) {
    this.value = value;
  }

}

export class RangeParamValue {

  value: string; // Ex. 0-25 or 26-75 or 75-100

  color: string;

  min: number;

  max: number;

  constructor(value: string, range?: string) {
    if (!value) {
      return;
    }
    this.value = value;
    const arr: string[] = (range || value).split('-');
    this.min = arr[0] == '∞' ? Number.NEGATIVE_INFINITY : +arr[0];
    this.max = arr[1] == '∞' ? Number.POSITIVE_INFINITY : +arr[1];
  }

}

interface PerformanceParams {
  LOC_PERFORMANCE_LOW: RangeParamValue;
  LOC_PERFORMANCE_NORMAL: RangeParamValue;
  LOC_PERFORMANCE_WARNING: RangeParamValue;
}

interface WokrstationUsageParams {
  LEVEL_0: NumberParamValue;
  LEVEL_1: NumberParamValue;
  LEVEL_2: NumberParamValue;
  LEVEL_3: NumberParamValue;
  LEVEL_4: NumberParamValue;
  LEVEL_5_PLUS: RangeParamValue;
}

@Injectable({
  providedIn: 'root'
})
export class SystemService extends Destroyer {

  private params: SystemParam[]; // filtered

  // Index sensitive
  private readonly performanceKeys: string[] = [
    'LOC_PERFORMANCE_LOW',
    'LOC_PERFORMANCE_NORMAL',
    'LOC_PERFORMANCE_WARNING',
    'HEATMAP_LEGEND_PERCENTAGES'
  ];

  // Index sensitive
  private readonly colorKeys: string[] = [
    'RPT_LOW_COLOR', // 0
    'RPT_NORMAL_COLOR', // 1
    'RPT_WARNING_COLOR', // 2
    'ACTIVE_COLOR', // 3
    'PASSIVE_COLOR', // 4
    'HEATMAP_LEGEND_COLORS', // 5
    'WKSTN_USAGE_LEGEND_COLORS' // 6
  ];

  // Index sensitive
  private readonly otherKeys: string[] = [
    'LOGIN_SESSION_TIMEOUT',
    'EMERGENCY_PERSONNEL',
    'WORK_STATION_NAMES'
  ];

  private readonly performanceParams: PerformanceParams = {
    LOC_PERFORMANCE_LOW: new RangeParamValue('0-25'),
    LOC_PERFORMANCE_NORMAL: new RangeParamValue('26-75'),
    LOC_PERFORMANCE_WARNING: new RangeParamValue('76-100')
  };

  private readonly wokrstationUsageParams: WokrstationUsageParams = {
    LEVEL_0: new NumberParamValue(0),
    LEVEL_1: new NumberParamValue(1),
    LEVEL_2: new NumberParamValue(2),
    LEVEL_3: new NumberParamValue(3),
    LEVEL_4: new NumberParamValue(4),
    LEVEL_5_PLUS: new RangeParamValue('>=5', '5-∞'),
  };

  private readonly wokrstationUsageParams$ = Object.entries(this.wokrstationUsageParams);

  performanceColorLegends: RangeParamValue[]; // for Ranges

  wokrstationUsageColorLegends: NumberParamValue[]; // for  Values/Ranges

  activeColor: string;

  passiveColor: string;

  // Returns time in minutes
  get maxIdleTime(): number | undefined {
    return this.findValue(this.otherKeys[0]);
  }

  get isEmergencyPersonnel(): boolean {
    const value = this.findValue(this.otherKeys[1]);
    return value == 1;
  }

  get workstations(): string[] | null {
    const names: string = this.findValue(this.otherKeys[2]);
    return names ? names.split(',').map(x => x.trim().toLowerCase()) : null;
  }

  private paramsSubject = new BehaviorSubject<boolean>(false);
  public params$ = this.paramsSubject.asObservable();

  private paramsLoadSubject = new Subject<void>();
  public paramsLoaded$ = this.paramsLoadSubject.asObservable();

  constructor(
    private api: ApiService,
    private storage: StorageService
  ) {
    super();
    this.init();
  }

  private init(): void {
    this.addSubscription(this.storage.user$.subscribe((user: any) => {
      if (!user) {
        delete this.params;
        return;
      }
      if (this.params) {
        return;
      }
      this.loadParams();
    }));
  }

  private findValue(key: string): any | undefined {
    return this.params && this.params.find(x => x.name == key)?.value;
  }

  private getActiveColor(): string {
    return this.findColor(this.colorKeys[3]);
  }

  private getPassiveColor(): string {
    return this.findColor(this.colorKeys[4]);
  }

  private loadParams(): void {
    const keys: string[] = [
      ...this.performanceKeys,
      ...this.colorKeys,
      ...this.otherKeys
    ].sort();
    const url: string = `system-parameter?parameterName=${keys}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.params = (res.items || []).map((x: any) => {
            return {
              name: x.parameterName,
              value: x.parameterValue
            };
          });
          this.setPerformanceParams();
          this.setWorkstationUsageParams();
          this.performanceColorLegends = Object.values(this.performanceParams);
          this.wokrstationUsageColorLegends = Object.values(this.wokrstationUsageParams);
          this.activeColor = this.getActiveColor();
          this.passiveColor = this.getPassiveColor();
          this.paramsLoadSubject.next();
          this.paramsSubject.next(true);
        }
      }), 'loadParamsSub');
  }

  private setPerformanceParams(): void {
    const key1 = this.performanceKeys[0];
    const key2 = this.performanceKeys[1];
    const key3 = this.performanceKeys[2];

    const param1 = this.params.find(x => x.name == key1);
    const param2 = this.params.find(x => x.name == key2);
    const param3 = this.params.find(x => x.name == key3);

    const lowParam = new RangeParamValue(param1?.value);
    const normalParam = new RangeParamValue(param2?.value);
    const warningParam = new RangeParamValue(param3?.value);

    this.performanceParams[key1] = lowParam;
    this.performanceParams[key2] = normalParam;
    this.performanceParams[key3] = warningParam;

    const color1 = this.getPerformanceColor(lowParam.min);
    if (isValidColor(color1)) {
      lowParam.color = color1;
    } else {
      console.error(`Invalid color: ${this.colorKeys[0]} => Fix this: ${color1}`);
    }

    const color2 = this.getPerformanceColor(normalParam.min);
    if (isValidColor(color2)) {
      normalParam.color = color2;
    } else {
      console.error(`Invalid color: ${this.colorKeys[1]} => Fix this: ${color2}`);
    }

    const color3 = this.getPerformanceColor(warningParam.min);
    if (isValidColor(color3)) {
      warningParam.color = color3;
    } else {
      console.error(`Invalid color: ${this.colorKeys[1]} => Fix this: ${color3}`);
    }
  }

  private setWorkstationUsageParams(): void {
    const colorKey = this.colorKeys[6];
    const entries = this.wokrstationUsageParams$;
    const length = entries.length;
    for (let i = 0; i < length; i++) {
      const param = entries[i][1];
      const color = this.findColor(colorKey)?.split(',')[i];
      if (isValidColor(color)) {
        param.color = color;
      } else {
        console.error(`Invalid color: ${colorKey} => Fix this: ${color}`);
      }
    }
  }

  getPerformanceColor(value: number): string | undefined {

    if (!this.params?.length) {
      return undefined;
    }

    if (!isFinite(value) || isNaN(value)) {
      return undefined;
    }

    const low = this.performanceParams[this.performanceKeys[0]];
    const normal = this.performanceParams[this.performanceKeys[1]];
    const warning = this.performanceParams[this.performanceKeys[2]];

    if (low && inRange(value, low.min, low.max)) {
      return this.findColor(this.colorKeys[0]);
    }
    if (normal && inRange(value, normal.min, normal.max)) {
      return this.findColor(this.colorKeys[1]);
    }
    if (warning && value >= warning.min) {
      return this.findColor(this.colorKeys[2]);
    }
    return undefined;
  }

  getWorkstationUsageColor(value: number): string | undefined {

    if (!this.params?.length) {
      return undefined;
    }

    if (!isFinite(value) || isNaN(value)) {
      return undefined;
    }

    value = isFloat(value) ? parseInt(value.toString()) : value; // ground value

    const colorKey = this.colorKeys[6];
    const entries = this.wokrstationUsageParams$;
    const length = entries.length;
    for (let i = 0; i < length; i++) {
      const param = entries[i][1];
      if (param instanceof NumberParamValue && value == param.value) {
        return this.findColor(colorKey)?.split(',')[i];
      }
      if (param instanceof RangeParamValue && inRange(value, param.min, param.max)) {
        return this.findColor(colorKey)?.split(',')[i];
      }
    }
    return undefined;
  }

  findColor(key: string): string | undefined {
    return this.findValue(key);
  }

  getHeatmapParamValues(): any {
    const values = this.findColor('HEATMAP_LEGEND_PERCENTAGES') || '1-25, 26-50, 51-75, 76';
    const valuesArray = values ? values.split(',') : [];
    const rangesArray = valuesArray.map(range => range.split('-').map(Number));
    const colors = this.findColor('HEATMAP_LEGEND_COLORS') || 'cyan, blue, green, yellow, red';
    const colorsArray = colors ? colors.split(',') : [];
    if (valuesArray.length > 0 && valuesArray[valuesArray.length - 1].split('-').length == 1) {
      valuesArray[valuesArray.length - 1] = '>=' + valuesArray[valuesArray.length - 1];
    }
    return { valuesArray, rangesArray, colorsArray };
  }

}
