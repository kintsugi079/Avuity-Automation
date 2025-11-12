import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule } from '@ionic/angular';
import { finalize, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { ApiService } from '../../../../services/api/api.service';
import { ToastService } from '../../../../services/toast/toast.service';
import { SSOConfigBll } from './sso-config.bll';

@Component({
  standalone: true,
  selector: 'app-sso-config',
  templateUrl: './sso-config.page.html',
  styleUrls: ['./sso-config.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  providers: [SSOConfigBll]
})
export class SSOConfigPage extends BasePage implements OnInit {

  readonly types: any[] = [
    { id: 'Internal', name: 'Internal' },
    { id: 'Google', name: 'Google' },
    { id: 'Microsoft Outlook 365', name: 'Microsoft Outlook 365' }
  ];

  isLoading: boolean;

  configForm: FormGroup;

  configUrl: any;

  constructor(
    private formBuilder: FormBuilder,
    public bll: SSOConfigBll,
    private api: ApiService,
    private toast: ToastService
  ) {
    super(bll);
    this.createConfigForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => {
      this.isLoading = x;
      this.updateForm();
    }));
    this.bll.getSSOConfig();
  }

  createConfigForm() {
    this.configForm = this.formBuilder.group({
      type: [this.bll.ssoConfig.type, [Validators.required]],
      endpoint: [this.bll.ssoConfig.endpoint, [Validators.required]],
      configFile: ['', []],
      admin_email: ['', [Validators.email]],
      user: ['', []],
      tenant_id: ['', []],
      pass: ['', []],
      keyExpirationDate: ['', []],
    });
  }

  getControl(key: string): FormControl {
    return this.configForm.controls[key] as FormControl;
  }

  getFormValue(key: string): any {
    return this.getControl(key).value;
  }

  private updateForm(): void {
    if (!this.configForm) {
      return;
    }
    const controls: string[] = Object.keys(this.configForm.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      const value = this.bll.ssoConfig[x];
      if (x !== 'pass') {
        control.setValue(value);
      }
    });
  }

  createUpdateItem(): void {
    this.isLoading = true;
    let url = 'sso-config/update';
    let type = this.getFormValue('type');
    const formData = new FormData();
    formData.append('type', type);
    formData.append('endpoint', this.getFormValue('endpoint'));
    if (type == 'Microsoft Outlook 365') {
      formData.append('user', this.getFormValue('user'));
      if (this.getFormValue('tenant_id')) {
        formData.append('tenant_id', this.getFormValue('tenant_id'));
      }
      if (this.getFormValue('pass')) {
        formData.append('pass', this.getFormValue('pass'));
      }
      if (this.getFormValue('keyExpirationDate')) {
        formData.append('keyExpirationDate', this.moment(this.getFormValue('keyExpirationDate')).format('YYYY-MM-DD'));
      } else {
        formData.append('keyExpirationDate', '');
      }
      formData.append('admin_email', this.getFormValue('admin_email'));
    }
    if (type == 'Google') {
      formData.append('configFile', this.configUrl);
      formData.append('admin_email', this.getFormValue('admin_email'));
    }
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.isLoading = false))
      .subscribe({
        next: () => {
          this.toast.showSnackbar({ message: 'Updated successfully', panelClass: 'success' });
        },
        error: this.bll.errorFn
      }), 'saveSSOConfigSub');
  }


  uploadConfigFile(event: any): void {
    this.configUrl = event.target.files[0];
    var reader = new FileReader();
    reader.readAsDataURL(event.target.files[0]);

  }


}
