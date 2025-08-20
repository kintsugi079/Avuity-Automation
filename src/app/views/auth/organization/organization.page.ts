import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { NavController } from '@ionic/angular';
import { BasePage } from '../../../commons/base.page';
import { StorageService } from '../../../services/storage/storage.service';
import { ThemeService } from '../../../services/theme/theme.service';
import { getOrganization, mailto } from '../../../utils/utils';
import { OrganizationBll } from './organization.bll';

@Component({
  standalone: false,
  selector: 'app-organization',
  templateUrl: './organization.page.html',
  providers: [OrganizationBll]
})
export class OrganizationPage extends BasePage implements OnInit {

  isMobileDevice: boolean;

  form!: FormGroup;

  isLoading: boolean;

  internal: boolean;

  redirectUrl: string;

  logo: string = '/assets/logos/avuity-logo2.png';

  constructor(
    private formBuilder: FormBuilder,
    private storage: StorageService,
    private route: ActivatedRoute,
    private theme: ThemeService,
    private nav: NavController,
    public bll: OrganizationBll
  ) {
    super();
    this.isMobileDevice = bll.isMobileDevice;
    this.createForm();
  }

  async ngOnInit(): Promise<void> {
    this.addSubscription(this.bll.isLoading$.subscribe(x => {
      this.isLoading = x;
    }));
    this.addSubscription(this.bll.isInternal$.subscribe(x => {
      this.internal = x;
    }));
    this.redirectUrl = this.route.snapshot.queryParamMap.get('redirect');
    if (this.isMobileDevice) {
      this.storage.getLogo().then((x: string) => {
        this.logo = x;
      });
    } else {
      const orgz: string = getOrganization();
      await this.setValues(orgz);
      this.storage.getUser().then((user) => {
        if (user) {
          const url = this.redirectUrl || '/home';
          this.nav.navigateRoot(url);
        }
      });
    }
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      organization: ['', Validators.required]
    });
  }

  trimValue(field: string): void {
    const control = this.form.get(field);
    if (control.value) {
      const value = control.value.trim();
      control.setValue(value, { emitEvent: false });
    }
  }

  onClear(): void {
    this.form.get('organization').setValue('');
    this.internal = false;
    this.logo = '/assets/logos/avuity-logo2.png';
    const defaultColor = this.theme.defaultColor;
    this.theme.setTheme(defaultColor);
    this.storage.setTheme(defaultColor);
  }

  async setValues(org: string): Promise<void> {
    org = org.toLowerCase();
    await this.storage.setOrganization(org);
    await this.bll.loadBrandInfo(org).then(() => {
      this.addSubscription(
        this.bll.logo$.subscribe((res: any) => {
          if (res) {
            this.logo = res;
            this.bll.getSocialLogin();
          }
        }), 'brandSub');
    });
  }

  onMsalLogin(): void {
    this.bll.onMsalLogin();
  }

  onSocialLogin(): void {
    this.bll.onSocialLogin();
  }

  onOAuthLogin(): void {
    this.bll.onOAuthLogin();
  }

  navigateToLogin(): void {
    const loginType = this.bll.loginType.getValue();
    this.nav.navigateRoot('login', {
      state: {
        redirectUrl: this.redirectUrl,
        type: loginType
      }
    });
    this.internal = false;
  }

  async openContactSupport(): Promise<void> {
    const url = await this.storage.getSupportLink();
    if (!url) {
      const email = await this.storage.getSupportEmail();
      mailto(email);
      return;
    }
    window.open(url, '_blank');
  }

  registerNow(): void {
    this.nav.navigateForward('register');
  }

}
