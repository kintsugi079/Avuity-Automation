import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InAppBrowser, InAppBrowserOptions } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { IonicModule, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { BasePage } from '../../../commons/base.page';
import { mailto } from '../../../utils/utils';
import { LoginBll } from './login.bll';

@Component({
  standalone: true,
  selector: 'app-login',
  templateUrl: './login.page.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    TranslateModule
  ],
  providers: [LoginBll]
})
export class LoginPage extends BasePage implements OnInit, OnDestroy {

  isMobileDevice: boolean;

  form!: FormGroup;

  isLoading: boolean;

  logo: string;

  constructor(
    private formBuilder: FormBuilder,
    private nav: NavController,
    private iab: InAppBrowser,
    public bll: LoginBll
  ) {
    super(bll);
    this.isMobileDevice = this.bll.device.isMobile();
    this.createForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => {
      this.isLoading = x;
    }));
    this.addSubscription(this.bll.isError$.subscribe(x => {
      if (x == true && this.form) {
        this.form.reset();
      }
    }));
    this.bll.storage.getLogo().then((x: string) => {
      this.logo = x;
      if (!x) {
        this.nav.navigateRoot('organization', { replaceUrl: true });
      }
    });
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
    this.bll.userLogin(formData);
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
    const url = await this.bll.storage.getSupportLink();

    if (!url) {
      const email = await this.bll.storage.getSupportEmail();
      mailto(email);
      return;
    }

    if (!this.bll.device.isRealMobile) {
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
