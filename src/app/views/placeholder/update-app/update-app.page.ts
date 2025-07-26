import { Component } from '@angular/core';
import { AppLauncher } from '@capacitor/app-launcher';
import { Device } from '@capacitor/device';
import { environment as env } from '../../../../environments/environment';

@Component({
  standalone: false,
  selector: 'app-update-app',
  templateUrl: './update-app.page.html',
  styleUrls: ['./update-app.page.scss']
})
export class UpdateAppPage {

  constructor() { }

  async goToUpdate() {
    const deviceInfo = await Device.getInfo();
    if (deviceInfo.platform === 'ios') {
      AppLauncher.openUrl({ url: env.appStoreLink });
    } else if (deviceInfo.platform === 'android') {
      AppLauncher.openUrl({ url: env.googlePlayLink });
    }
  }

}
