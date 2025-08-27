import { CommonModule } from '@angular/common';
import { AfterViewInit, Component } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { Base } from '../../../../commons/base';
import { DeviceService } from '../../../../services/device/device.service';
import { focusElement } from '../../../../utils/utils';
import { PasswordResetBll } from './password-reset.bll';

@Component({
  standalone: true,
  selector: 'app-password-reset',
  templateUrl: './password-reset.page.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    TranslateModule
  ],
  providers: [PasswordResetBll]
})
export class PasswordResetPage extends Base implements AfterViewInit {

  isMobileDevice: boolean;

  form!: FormGroup;

  get control(): AbstractControl {
    return this.form.controls.email;
  }

  get errors(): ValidationErrors | null {
    return this.control.errors;
  }

  get untouched(): boolean {
    return this.control.untouched;
  }

  constructor(
    private nav: NavController,
    private device: DeviceService,
    private formBuilder: FormBuilder,
    private bll: PasswordResetBll
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
  }

  ngAfterViewInit(): void {
    this.focusEmail();
    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      const email: string = params.email;
      this.form.controls.email.setValue(email);
      this.focusEmail();
    }));
  }

  private focusEmail(): void {
    focusElement('focusField', null, 300);
  }

  private createForm(): void {
    this.form = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  onSubmit(): void {
    const email = this.form.value.email;
    this.bll.requestPasswordReset(email);
  }

  backToLogin(): void {
    this.nav.navigateBack('login');
  }

  registerNow(): void {
    this.nav.navigateForward('register');
  }

}
