import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonicModule, NavController } from '@ionic/angular';
import { take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';
import { ToastService } from '../../../services/toast/toast.service';

@Component({
  standalone: true,
  selector: 'app-social-login-auth',
  templateUrl: './social-login-auth.page.html',
  styleUrls: ['./social-login-auth.page.scss'],
  imports: [IonicModule]
})
export class SocialLoginAuthPage implements OnInit {

  private isMobileDevice: boolean;

  constructor(
    private storage: StorageService,
    private route: ActivatedRoute,
    private device: DeviceService,
    private toast: ToastService,
    private nav: NavController,
    private api: ApiService
  ) {
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    const auth_key = this.route.snapshot.queryParamMap.get('auth_key');
    this.storage.setUser({ auth_key }).then(() => {
      this.getUserInfoAndLogin();
    });
  }

  private getUserInfoAndLogin(): void {
    this.api.get('user/refresh')
      .pipe(take(1))
      .subscribe((res: any) => {
        this.toast.presentToast('Login Successful', 2000, 'success');
        this.storage.setUser(res.user).then(() => {
          // this.menu.updateMenu(true);
          const redirectUrl = this.route.snapshot.queryParamMap.get('redirect');
          const route = this.isMobileDevice ? 'tabs/home' : (redirectUrl || 'home');
          this.nav.navigateRoot(route, { replaceUrl: true });
        });
      });
  }

}
