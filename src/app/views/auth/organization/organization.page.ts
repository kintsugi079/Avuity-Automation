import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { BasePage } from '../../../commons/base.page';
import { StorageService } from '../../../services/storage/storage.service';
import { ThemeService } from '../../../services/theme/theme.service';
import { getOrganization, mailto } from '../../../utils/utils';
import { OrganizationBll } from './organization.bll';

@Component({
  standalone: true,
  selector: 'app-organization',
  templateUrl: './organization.page.html',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    TranslateModule
  ],
  providers: [OrganizationBll]
})
export class OrganizationPage extends BasePage implements OnInit {

  form: FormGroup;

  isMobileDevice: boolean;

  isLoading: boolean;

  logo: string = '/assets/logos/avuity-logo2.png';

  get internal(): boolean {
    return this.bll.isInternal;
  }

  get control(): AbstractControl | null {
    return this.form?.get('organization');
  }

  get organization(): string | undefined {
    return this.control?.value;
  }

  constructor(
    private formBuilder: FormBuilder,
    private storage: StorageService,
    private theme: ThemeService,
    private nav: NavController,
    public bll: OrganizationBll
  ) {
    super();
    this.isMobileDevice = bll.isMobileDevice;
    if (!this.isMobileDevice) {
      this.isLoading = true;
    }
    this.createForm();
  }

  async ngOnInit(): Promise<void> {
    this.addSubscription(this.bll.isLoading$.subscribe(x => {
      this.isLoading = x;
    }));
    if (this.isMobileDevice) {
      this.storage.getLogo().then((x: string) => {
        this.logo = x;
      });
    } else {
      const orgz: string = getOrganization();
      await this.setValues(orgz);
      const user = await this.storage.getUser();
      if (user) {
        const url = this.bll.redirectUrl || 'home';
        this.nav.navigateRoot(url, { replaceUrl: true });
      }
    }
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      organization: ['', Validators.required]
    });
  }

  onBlur(): void {
    const value = this.organization;
    if (value) {
      this.control.setValue(value.trim(), { emitEvent: false });
    }
  }

  onClear(): void {
    this.bll.isInternal = false;
    this.form.reset();
    this.logo = '/assets/logos/avuity-logo2.png';
    this.theme.setTheme('#FF9A00');
    this.storage.setTheme('#FF9A00');
  }

  async onSubmit(): Promise<void> {
    const org = this.organization.trim();
    await this.setValues(org);
  }

  private async setValues(org: string): Promise<void> {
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
