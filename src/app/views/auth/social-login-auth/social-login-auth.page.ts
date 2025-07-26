import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { DeviceService } from '../../../services/device/device.service';
import { MenuService } from '../../../services/menu/menu.service';
import { StorageService } from '../../../services/storage/storage.service';
import { ToastService } from '../../../services/toast/toast.service';

@Component({
  standalone: false,
  selector: 'app-social-login-auth',
  templateUrl: './social-login-auth.page.html',
  styleUrls: ['./social-login-auth.page.scss']
})
export class SocialLoginAuthPage implements OnInit {

  private isMobileDevice: boolean;

  constructor(
    private storage: StorageService,
    private route: ActivatedRoute,
    private device: DeviceService,
    private toast: ToastService,
    private nav: NavController,
    private menu: MenuService,
    private api: ApiService
  ) {
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    const auth_key = this.route.snapshot.queryParamMap.get('auth_key');
    this.storage.setUser({ auth_key }).then(() => {
      this.getUserInfoandLogin();
    });
  }

  private getUserInfoandLogin(): void {
    this.api.get('user/refresh')
      .pipe(take(1))
      .subscribe((res: any) => {
        this.toast.presentToast('Login Successful', 2000, 'success');
        this.storage.setUser(res.user).then(() => {
          this.menu.initPages(true);
          if (this.isMobileDevice) {
            this.nav.navigateRoot('tabs/home');
          } else {
            this.nav.navigateRoot('home');
          }
        });
      });
  }

}
