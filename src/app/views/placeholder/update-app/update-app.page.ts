import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AppLauncher } from '@capacitor/app-launcher';
import { Device } from '@capacitor/device';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { environment as env } from '../../../../environments/environment';

@Component({
  standalone: true,
  selector: 'app-update-app',
  templateUrl: './update-app.page.html',
  styleUrls: ['./update-app.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    TranslateModule
  ],
})
export class UpdateAppPage {

  constructor() { }

  async goToUpdate(): Promise<void> {
    const deviceInfo = await Device.getInfo();
    if (deviceInfo.platform === 'ios') {
      AppLauncher.openUrl({ url: env.appStoreLink });
    } else if (deviceInfo.platform === 'android') {
      AppLauncher.openUrl({ url: env.googlePlayLink });
    }
  }

}
