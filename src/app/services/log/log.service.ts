import { Injectable, Injector } from '@angular/core';
import { DeviceDetectorService, DeviceInfo } from 'ngx-device-detector';
import { take } from 'rxjs';
import { ApiService } from '../api/api.service';

@Injectable({
  providedIn: 'root'
})
export class LogService {

  logDumpEnabled: boolean = false;

  private _api: ApiService;
  get api(): ApiService {
    if (!this._api) {
      this._api = this.injector.get(ApiService);
    }
    return this._api;
  }

  private _device: DeviceDetectorService;
  get device(): DeviceDetectorService {
    if (!this._device) {
      this._device = this.injector.get(DeviceDetectorService);
    }
    return this._device;
  }

  constructor(private injector: Injector) {
    // noop
  }

  getDeviceInfo(): DeviceInfo {
    return this.device.getDeviceInfo();
  }

  logDump(data: any): void {
    if (!this.logDumpEnabled) {
      return;
    }
    const url: string = 'user/log-dump';
    this.api.post(url, data).pipe(take(1)).subscribe();
  }

}
