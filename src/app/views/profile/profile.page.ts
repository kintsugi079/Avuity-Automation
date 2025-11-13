import { CommonModule } from '@angular/common';
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { InAppBrowser, InAppBrowserOptions } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Device } from '@capacitor/device';
import { ActionSheetController, AlertController, IonicModule, NavController } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { AcceptType } from '../../commons/accept-types';
import { BasePage } from '../../commons/base.page';
import { Language } from '../../commons/i18n.model';
import { AppSettings } from '../../services/app-settings/app-settings';
import { DeviceService } from '../../services/device/device.service';
import { SessionService } from '../../services/session/session.service';
import { getAbsoluteUrl, isUndefined, mailto, toBoolean } from '../../utils/utils';
import { AccessTokenComponent } from '../modals/access-token/access-token.component';
import { I18nService } from './../../services/i18n/i18n.service';
import { ProfileBll } from './profile.bll';
import { FloorDetails, User } from './profile.model';

@Component({
  standalone: true,
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatCheckboxModule,
    MatFormFieldModule,
    MatIconModule,
    TranslateModule
  ],
  providers: [ProfileBll]
})
export class ProfilePage extends BasePage implements OnInit {

  @ViewChild('fileInput') fileInput?: ElementRef;

  isMobileDevice: boolean;

  isLoading: boolean;

  userForm: FormGroup;

  accountForm: FormGroup;

  dashboardConfigForm?: FormGroup;

  userData: User;

  language: string;

  picture: string; // selected image as Base64Image

  file: File; // selected image file

  canCreateAccessToken: boolean;

  readonly acceptTypes: string = AcceptType.Image;

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  get apiDocUrl(): string {
    return '/#/api-docs';
  }

  get languages(): Language[] {
    return this.i18n.languages;
  }

  get hasPicture(): boolean {
    return !!this.userData?.picture;
  }

  get userType(): string {
    return this.userData?.utype || 'internal';
  }

  get isInternal(): boolean {
    return this.userType == 'internal';
  }

  get autoAccept(): FormControl {
    const form = this.isMobileDevice ? this.userForm : this.accountForm;
    return form.get('autoAccept') as FormControl;
  }

  constructor(
    public bll: ProfileBll,
    private dialog: MatDialog,
    private i18n: I18nService,
    private iab: InAppBrowser,
    private nav: NavController,
    private settings: AppSettings,
    private device: DeviceService,
    private alert: AlertController,
    private session: SessionService,
    private formBuilder: FormBuilder,
    private sheet: ActionSheetController
  ) {
    super(bll);
    this.isMobileDevice = device.isMobile();
    this.createUserForm();
    this.createAccountForm();
    this.createDashboardConfigForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.storage.user$.subscribe((user: any) => {
      if (this.isDestroyed || !user || !this.userData) {
        return;
      }
      this.userData = user;
      const picture = user.picture;
      if (picture) {
        this.userData.picture = picture.startsWith('http') ? picture : this.baseUrl + picture;
      }
    }));
    this.bll.storage.getAccessRole().then((access: any) => {
      const system = access?.SYSTEM as string[];
      if (system?.includes('accessTokenCreate')) {
        this.canCreateAccessToken = true;
      }
    });
  }

  ionViewDidEnter(): void {
    this.bll.storage.getLanguage().then((lang: Language) => {
      if (lang) {
        this.userForm.get('language').setValue(lang.LanguageName);
      }
    });
    this.subscribeProfile();
    this.bll.loadProfile();
  }

  private createUserForm(): void {
    this.userForm = this.formBuilder.group({
      userName: ['', [Validators.required]],
      firstName: ['', [Validators.required, Validators.maxLength(45)]],
      lastName: ['', [Validators.required, Validators.maxLength(45)]],
      email: ['', [Validators.required, Validators.email]],
      role: ['', [Validators.required]],
      location: [''],
      building: [''],
      floor: [''],
      language: [''],
      companyName: [''],
      department: [''],
      unitOfTempInF: ['1', [Validators.required]]
    });
    if (this.isMobileDevice) {
      const control = new FormControl();
      this.userForm.addControl('autoAccept', control);
    }
    this.userForm.disable();
  }

  private createAccountForm(): void {
    this.accountForm = this.formBuilder.group({
      bookingRestrictionName: [''],
      lastLogin: ['', [Validators.required]],
      apiAccessToken: ['']
    });
    if (!this.isMobileDevice) {
      const control = new FormControl();
      this.accountForm.addControl('autoAccept', control);
    }
  }

  private async createDashboardConfigForm() {
    const user = await this.bll.storage.getUser();
    const email: string = user.email;
    const allowedDomains: string[] = this.settings.dashboard?.allowedDomains || [];
    const allowed = allowedDomains.some(x => email.endsWith(x.trim())); // temporary logic
    if (!allowed) {
      return;
    }
    const value = toBoolean(user.useCustomDash);
    this.dashboardConfigForm = this.formBuilder.group({
      useCustomDashboard: [value]
    });
  }

  onLanguageSelection(lang: any): void {
    const value = lang.LanguageName;
    const control = this.userForm.get('language');
    if (control.value == value) {
      return;
    }
    control.setValue(value);
    control.markAsDirty();
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed) {
        return;
      }
      this.i18n.changeLanguage(lang);
    }, 200);
  }

  resetAccessToken(): void {
    this.bll.resetAccessToken();
  }

  deletePicture(): void {
    this.file = null;
    this.picture = null;
    this.userData.picture = null;
    this.userForm.markAsDirty();
  }

  // Clear the file input field to make sure the change event fire.
  private clearFileInput(): void {
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }
  }

  onFileSelect(event: any): void {
    const file: File = event.target.files[0];
    if (!file) {
      return;
    }
    if (!this.acceptTypes.includes(file.type)) {
      this.bll.toast.presentToast('Profile.messages.image-type', 2000, 'warn');
    } else if (file.size > 500000) {
      this.bll.toast.presentToast('Profile.messages.image-size', 2000, 'warn');
    } else {
      this.file = file;
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const image = reader.result as string;
        this.picture = image;
        this.userData.picture = image;
        this.userForm.markAsDirty();
      }
    }
    this.clearFileInput();
  }

  private async pickImage(): Promise<void> {
    const deviceInfo = await Device.getInfo();
    const photosNotAllowed = deviceInfo.operatingSystem == 'android' && +deviceInfo.osVersion > 12;
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: true,
      resultType: CameraResultType.DataUrl,
      source: photosNotAllowed ? undefined : CameraSource.Photos
    });

    const base64Image = image.dataUrl;
    const type = base64Image.split(';')[0].split(':')[1];
    const sizeInBytes = base64Image.length * (3 / 4);
    const sizeInKB = sizeInBytes / 1024;

    if (!this.acceptTypes.includes(type)) {
      this.bll.toast.presentToast('Profile.messages.image-type', 2000, 'warn');
    } else if (sizeInKB > 500) {
      this.bll.toast.presentToast('Profile.messages.image-size', 2000, 'warn');
    } else {
      this.picture = base64Image;
      this.userData.picture = base64Image;
      this.userForm.markAsDirty();
    }
  }

  async selectImage(): Promise<void> {
    const sheet = await this.sheet.create({
      header: 'Select Image Source',
      buttons: [
        {
          text: 'Load from library',
          handler: async () => {
            await this.pickImage();
          }
        },
        {
          text: 'Cancel',
          role: 'cancel'
        }
      ]
    });
    await sheet.present();
  }

  refreshProfile(): void {
    this.bll.loadProfile();
  }

  private subscribeProfile(): void {
    this.accountForm.disable()

    this.addSubscription(this.bll.user$.subscribe((user: User) => {
      this.userData = user;

      if (!user) {
        return;
      }

      const picture = user.picture;
      if (picture) {
        this.userData.picture = picture.startsWith('http') ? picture : this.baseUrl + picture;
      }

      if (this.isInternal) {
        this.userForm.get('firstName').enable();
        this.userForm.get('lastName').enable();
        this.userForm.get('unitOfTempInF').enable();
      }

      this.userForm.get('userName').setValue(user.username);
      this.userForm.get('firstName').setValue(user.firstName);
      this.userForm.get('lastName').setValue(user.lastName);
      this.userForm.get('email').setValue(user.email);
      this.userForm.get('role').setValue(user.role);
      this.userForm.get('department').setValue(user.department);
      this.userForm.get('companyName').setValue(user.company);
      const unitOfTempInF = isUndefined(user.unitOfTempInF) ? '0' : `${user.unitOfTempInF}`;
      this.userForm.get('unitOfTempInF').setValue(unitOfTempInF);

      this.userForm.get('language').enable(); // used in mobile only

      const autoAccept = this.autoAccept;
      autoAccept.enable();
      autoAccept.setValue(user.optIn);

      this.accountForm.get('bookingRestrictionName').setValue(user.bookingRestrictionName);
      const lastLogin = this._moment.utc(user.updated_at).local().format('MMM DD, YYYY hh:mm A');
      this.accountForm.get('lastLogin').setValue(lastLogin);
      this.accountForm.get('apiAccessToken').setValue(user.access_token);

      if (this.dashboardConfigForm) {
        const value = toBoolean(user.useCustomDash);
        this.dashboardConfigForm.get('useCustomDashboard').setValue(value);
      }
    }), 'loadUserSub');

    if (this.isMobileDevice) {
      this.addSubscription(this.bll.floorDetails$.subscribe((data: FloorDetails) => {
        if (data) {
          this.userForm.get('location').setValue(data.location.locationName);
          this.userForm.get('building').setValue(data.building.buildingName);
          this.userForm.get('floor').setValue(data.floor.floorName);
        }
      }), 'locationSub');
    }
  }

  updateProfile(): void {
    if (this.isMobileDevice) {
      const blob = base64ToBlob(this.picture);
      this.saveProfile(blob);
    } else {
      this.saveProfile();
    }
  }

  updateAccountForm(): void {
    this.saveProfile(this.file, () => {
      const form = this.accountForm;
      if (form?.dirty) {
        form.markAsPristine();
      }
    });
  }

  resetPassword(): void {
    const email = this.userForm.get('email').value;
    this.bll.resetPassword(email);
  }

  async logOut(): Promise<void> {

    if (!this.isMobileDevice) {
      this.session.close();
      return;
    }

    const logoutAlert = await this.alert.create({
      header: 'Confirm Log Out',
      message: 'Are you sure you want to logout from the application?',
      buttons: [
        {
          text: 'Yes',
          handler: async () => {
            sessionStorage.clear();
            const isIntune = localStorage.getItem('isIntune');
            if (this.userType == 'office365' && isIntune == 'true') {
              const { IntuneMAM } = await import('@ionic-enterprise/intune'); // To avoid import on web
              const enrolled = await IntuneMAM.enrolledAccount()
              if (enrolled?.upn) {
                try {
                  await IntuneMAM.deRegisterAndUnenrollAccount(enrolled);
                } catch (error: any) {
                  this.bll.toast.presentToast('Something went worng.');
                }
              }
            }
            await this.session.close();
          }
        },
        {
          text: 'Cancel',
          role: 'destructive',
          handler: () => { }
        }
      ]
    });
    await logoutAlert.present();
  }

  async openContactSupport(): Promise<void> {
    const url = await this.bll.storage.getSupportLink();

    if (!url) {
      const email = await this.bll.storage.getSupportEmail();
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

  getLink(url: string): string {
    return getAbsoluteUrl(url);
  }

  openEditor(): void {
    this.nav.navigateForward('editor');
  }

  saveDashboardConfig(): void {
    this.saveProfile(this.file, () => {
      const form = this.dashboardConfigForm;
      if (form?.dirty) {
        form.markAsPristine();
      }
    });
  }

  private saveProfile(image: Blob | string = this.file, onComplete?: () => void): void {
    const form = this.dashboardConfigForm;
    const useCustomDashboard = form && form.get('useCustomDashboard')?.value;
    this.bll.saveProfile(this.userForm, this.autoAccept?.value, image, useCustomDashboard, onComplete);
  }

  viewAccessTokens(): void {
    this.dialog.open(AccessTokenComponent, {
      data: { UserId: this.userData.UserId },
      width: '50%',
      maxWidth: '500px',
      minHeight: '500px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

}

function base64ToBlob(base64String: string): Blob | string {
  if (!base64String) {
    return base64String;
  }
  const byteString = atob(base64String.split(',')[1]);
  const mimeString = base64String.split(',')[0].split(':')[1].split(';')[0];
  const arrayBuffer = new ArrayBuffer(byteString.length);
  const uint8Array = new Uint8Array(arrayBuffer);
  for (let i = 0; i < byteString.length; i++) {
    uint8Array[i] = byteString.charCodeAt(i);
  }
  return new Blob([uint8Array], { type: mimeString });
}
