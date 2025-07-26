import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { InAppBrowser, InAppBrowserOptions} from '@awesome-cordova-plugins/in-app-browser/ngx';
import { NavController } from '@ionic/angular';
import { Observable, Subscription } from 'rxjs';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';
import { mailto } from '../../../utils/utils';
import { LoginBll } from './login.bll';

@Component({
  standalone: false,
  selector: 'app-login',
  templateUrl: './login.page.html',
  providers: [LoginBll]
})
export class LoginPage implements OnInit, OnDestroy {

  isMobileDevice: boolean;

  form!: FormGroup;

  isLoading$: Observable<boolean>;

  isError$: Observable<boolean>;

  redirectUrl: string;

  logo: string;

  private sub: Subscription;

  constructor(
    private formBuilder: FormBuilder,
    private storage: StorageService,
    private device: DeviceService,
    private nav: NavController,
    private iab: InAppBrowser,
    private router: Router,
    private bll: LoginBll
  ) {
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
  }

  ngOnInit(): void {
    this.redirectUrl = history.state.redirectUrl;
    this.storage.getLogo().then((x: string) => {
      this.logo = x;
      if (!x) {
        this.router.navigate(['organization'], { replaceUrl: true, skipLocationChange: false });
      }
    });
  }

  ngOnDestroy(): void {
    if (this.sub) {
      this.sub.unsubscribe();
    }
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      username: ['', [Validators.required]],
      password: ['', Validators.required]
    });
  }

  onLoginClicked(): void {
    const formData = new FormData();
    formData.append('username', this.form.value.username);
    formData.append('password', this.form.value.password);
    formData.append('applyPasswordPolicy', '1');
    this.bll.userLogin(formData, this.redirectUrl);
    this.initObservables();
  }

  initObservables(): void {
    this.isError$ = this.bll.isError$;
    this.isError$.subscribe(e => {
      if (e == true) {
        this.form.reset();
      }
    })
    this.isLoading$ = this.bll.isLoading$;
  }

  toOrg(): void {
    this.nav.navigateBack('organization');
  }

  resetPassword(): void {
    this.nav.navigateForward('password-reset');
  }

  registerNow(): void {
    this.nav.navigateForward('register');
  }

  async openContactSupport(): Promise<void> {
    const url = await this.storage.getSupportLink();

    if (!url) {
      const email = await this.storage.getSupportEmail();
      mailto(email);
      return;
    }

    if (!this.device.isRealMobile) {
      window.open(url, '_blank');
      return;
    }

    const options: InAppBrowserOptions = {
      location: 'no',
      hidden: 'no',
      zoom: 'yes',
      hardwareback: 'yes',
      closebuttoncaption: 'Cancel',
      disallowoverscroll: 'no',
      toolbar: 'yes',
      enableViewportScale: 'no',
      allowInlineMediaPlayback: 'no',
      presentationstyle: 'pagesheet'
    };
    this.iab.create(url, '_blank', options);
  }

}
