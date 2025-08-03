import { Component, OnInit } from '@angular/core';
import { NavController } from '@ionic/angular';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';

@Component({
  standalone: false,
  selector: 'app-auth-bridge',
  templateUrl: './auth-bridge.page.html',
  styleUrls: ['./auth-bridge.page.scss']
})
export class AuthBridgePage implements OnInit {

  private isMobileDevice: boolean;

  constructor(
    private nav: NavController,
    private device: DeviceService,
    private storage: StorageService
  ) {
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.storage.getUser().then((user: any) => {
      if (user) {
        this.proceedToLogin();
      } else {
        this.nav.navigateRoot('organization');
      }
    });
  }

  async proceedToLogin(): Promise<void> {
    if (this.isMobileDevice) {
      this.nav.navigateRoot('tabs/home');
    } else {
      this.nav.navigateRoot('home');
    }
  }

}
