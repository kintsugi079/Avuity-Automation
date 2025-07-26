import { Injectable } from '@angular/core';
import { Platform } from '@ionic/angular';

@Injectable({
  providedIn: 'root'
})
export class DeviceService {

  get isMobileWeb(): boolean {
    return this.platform.is('mobileweb');
  }

  get isRealMobile(): boolean {
    return this.platform.is('mobile') && !this.isMobileWeb;
  }

  get isIOS(): boolean {
    return this.platform.platforms().includes('ios');
  }

  constructor(private platform: Platform) {
    // noop
  }

  isMobile(): boolean {
    if (!this.platform.is('cordova') && !this.platform.is('android') && !this.platform.is('iphone')) {
      return false;
    } else if (this.platform.is('mobile') || this.isMobileWeb) {
      return true;
    }
    return false;
  }

}
