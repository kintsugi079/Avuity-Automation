import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';

@Component({
  standalone: false,
  selector: 'app-auth-bridge',
  templateUrl: './auth-bridge.page.html',
  styleUrls: ['./auth-bridge.page.scss']
})
export class AuthBridgePage implements OnInit {

  constructor(
    private router: Router,
    private device: DeviceService,
    private storage: StorageService
  ) {
    // noop
  }

  async ngOnInit(): Promise<void> {
    const isMobileDevice = this.device.isMobile();
    this.storage.getUser().then((user: any) => {
      const route = user ? (isMobileDevice ? '/tabs/home' : '/home') : '/organization';
      this.router.navigate([route], { replaceUrl: true });
    });
  }

}
