import { CommonModule } from '@angular/common';
import { Component, isDevMode } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { NavController } from '@ionic/angular';
import { fromEvent } from 'rxjs';
import { Base } from '../../../../commons/base';
import { DirectivesModule } from '../../../../directives/directives.module';
import { ResetPasswordBll } from './reset-password.bll';

@Component({
  standalone: true,
  selector: 'app-reset-password',
  templateUrl: './reset-password.page.html',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatProgressBarModule,
    DirectivesModule,
  ],
  providers: [ResetPasswordBll]
})
export class ResetPasswordPage extends Base {

  form!: FormGroup;

  logo: string;

  busy: boolean;

  isLoading: boolean;

  get canSave(): boolean {
    return this.form.valid && this.form.dirty;
  }

  get singleColumn(): boolean {
    return this.windowWidth < 800;
  }

  get username(): string {
    return this.bll.username;
  }

  get isOperationRunning(): boolean {
    return this.busy || this.isLoading;
  }

  get showForm(): boolean {
    if (this.busy) {
      return false;
    }
    if (isDevMode()) {
      return true;
    }
    return !!this.username;
  }

  constructor(
    private nav: NavController,
    private formBuilder: FormBuilder,
    private bll: ResetPasswordBll
  ) {
    super();
    this.createForm();
  }

  ngOnInit(): void {
    this.addResizeListener();
    this.bll.storage.getLogo().then((x: string) => {
      this.logo = x;
    });
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      this.validateToken(params.token);
    }));
  }

  private validateToken(token: string): void {
    if (!token) {
      this.backToLogin();
      return;
    }
    this.bll.validateToken(token, () => {
      if (!isDevMode()) {
        this.backToLogin();
      }
    });
  }

  private addResizeListener(): void {
    this.addSubscription(fromEvent(window, 'resize').subscribe((event: any) => {
      this.windowWidth = event.target.innerWidth;
    }));
  }

  private createForm(): void {
    const passwordPattern = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[^A-Za-z0-9]).{10,72}$|^.{16,72}$/
    this.form = this.formBuilder.group({
      password: ['', [Validators.required, Validators.pattern(passwordPattern)]],
      confirmPassword: ['', Validators.required],
    });
    this.form.addValidators(checkingPasswords);
  }

  getControl(key: string): AbstractControl {
    return this.form.controls[key];
  }

  get(key: string): any {
    return this.getControl(key).value;
  }

  hasError(key: string, validation: string): boolean {
    const control = this.getControl(key);
    return control.dirty && control.hasError(validation);
  }

  onSave(): void {
    const data = this.form.getRawValue();
    this.bll.resetPassword(data, () => {
      this.backToLogin();
    });
  }

  validate(control: AbstractControl, type: string): boolean {
    const value = control.value;
    const length = value.length;
    switch (type) {
      case 'special-character':
        return /[`!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?~]/.test(value);
      case 'number':
        return /\d/.test(value);
      case 'lowercase':
        return /[a-z]/.test(value);
      case 'uppercase':
        return /[A-Z]/.test(value);
      case 'min-length':
        return length >= 10;
      case 'max-length':
        return length <= 72;
      default:
        return false;
    }
  }

  backToLogin(): void {
    this.nav.navigateBack('login');
  }

  registerNow(): void {
    this.nav.navigateForward('register');
  }

}


function checkingPasswords(formGroup: FormGroup): ValidationErrors | null {
  const controls = formGroup.controls;
  const p1 = controls.password;
  const p2 = controls.confirmPassword;
  if (p1.invalid || p2.invalid) {
    return null;
  }
  return p1.value !== p2.value ? { 'notMatched': true } : null;
}
