import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { BasePage } from '../../../commons/base.page';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';
import { mailto } from '../../../utils/utils';
import { RegisterBll } from './register.bll';

@Component({
  standalone: true,
  selector: 'app-register',
  templateUrl: './register.page.html',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    TranslateModule
  ],
  providers: [RegisterBll]
})
export class RegisterPage extends BasePage {

  isMobileDevice: boolean;

  form!: FormGroup;

  isLoading: boolean;

  constructor(
    private storage: StorageService,
    private nav: NavController,
    private device: DeviceService,
    private formBuilder: FormBuilder,
    public bll: RegisterBll
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
    this.createForm();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
  }

  private createForm(): void {
    if (this.isMobileDevice) {
      this.form = this.formBuilder.group({
        username: ['', [Validators.required]],
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        organization: ['', Validators.required],
        password: ['', [Validators.required, Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[^A-Za-z0-9]).{10,}$|^.{16,}$')]],
        confirmPassword: ['', Validators.required]
      }, { validators: this.checkPasswords })
    } else {
      this.form = this.formBuilder.group({
        username: ['', [Validators.required]],
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.pattern('^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[^A-Za-z0-9]).{10,}$|^.{16,}$')]],
        confirmPassword: ['', Validators.required]
      }, { validators: this.checkPasswords })
    }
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

  private checkPasswords(group: FormGroup) {
    const pass = group.get('password').value;
    const confirmPass = group.get('confirmPassword').value;
    const result = (!!pass && !!confirmPass) && pass !== confirmPass ? { passwordsNotEqual: true } : null;
    return result;
  }

  onRegister(): void {
    const data = this.form.getRawValue();
    this.bll.registerUser(data);
  }

  backToLogin(): void {
    this.nav.navigateBack('organization');
  }

}
