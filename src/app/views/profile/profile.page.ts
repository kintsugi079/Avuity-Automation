import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Camera, CameraResultType, CameraSource } from '@capacitor/camera';
import { InAppBrowser, InAppBrowserOptions } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { ActionSheetController, AlertController, NavController } from '@ionic/angular';
import { BasePage } from '../../commons/base.page';
import { Language } from '../../commons/i18n.model';
import { AppSettings } from '../../services/app-settings/app-settings';
import { DeviceService } from '../../services/device/device.service';
import { SessionService } from '../../services/session/session.service';
import { getAbsoluteUrl, isUndefined, mailto, toBoolean } from '../../utils/utils';
import { AcessTokenComponent } from '../modals/acess-token/acess-token.component';
import { I18nService } from './../../services/i18n/i18n.service';
import { ProfileBll } from './profile.bll';
import { LocationDetails, User } from './profile.model';

@Component({
  standalone: false,
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  providers: [ProfileBll]
})
export class ProfilePage extends BasePage implements OnInit {

  isMobileDevice: boolean;

  isLoading: boolean;

  autoAccept: boolean;

  userForm: FormGroup;

  accountForm: FormGroup;

  dashboardConfigForm?: FormGroup;

  userData: User;

  locationDetails: LocationDetails;

  language: string;

  selected: boolean;

  imagePickerOptions = {
    maximumImagesCount: 1,
    quality: 50
  };

  picture: any = null;

  url: any = null;

  canCreateAccessToken: boolean = false;

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  get apiDocUrl(): string {
    return `/#/api-docs`;
  }

  get languages(): Language[] {
    return this.i18n.languages;
  }

  constructor(
    private settings: AppSettings,
    private as: ActionSheetController,
    private session: SessionService,
    private device: DeviceService,
    private formBuilder: FormBuilder,
    private nav: NavController,
    private iab: InAppBrowser,
    private i18n: I18nService,
    private dialog: MatDialog,
    private alert: AlertController,
    public bll: ProfileBll
  ) {
    super(bll);
    this.isMobileDevice = this.device.isMobile();
    this.createUserForm();
    this.createAccountDetailsForm();
    this.createDashboardConfigForm();
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.storage.getAccessRole().then((access: any) => {
      const system = access.SYSTEM as string[];
      if (system?.includes('accessTokenCreate')) {
        this.canCreateAccessToken = true;
      }
    });
  }

  ionViewDidEnter(): void {
    this.bll.storage.getLanguage().then(async (lang) => {
      if (lang) {
        this.userForm.controls['language'].setValue(lang.LanguageName);
      }
    });
    this.setProfileDetails();
    this.initProfile();
  }

  changeLanguage(lang: any): void {
    this.userForm.controls['language'].setValue(lang.LanguageName);
    this.i18n.changeLanguage(lang);
  }

  resetAccessToken(): void {
    this.bll.resetAccessToken();
  }

  onFileChanged(event: any): void {
    this.url = event.target.files[0];
    var reader = new FileReader();
    reader.readAsDataURL(event.target.files[0]);

    let changeImg: boolean = true;
    if (event.target.files[0].size > 500000) {
      changeImg = false
      this.bll.toast.presentToast('Profile.messages.image-size', 2000, 'warn');
    }
    reader.onload = (_event) => {
      if (changeImg) {
        this.picture = reader.result;
      }
    }
  }

  async pickImage() {
    const image = await Camera.getPhoto({
      quality: 90,
      allowEditing: false,
      resultType: CameraResultType.DataUrl,
      source: CameraSource.Photos
    });

    let base64Image = image.dataUrl;
    let sizeInBytes = base64Image.length * (3 / 4);
    let sizeInKB = sizeInBytes / 1024;

    if (sizeInKB > 500) {
      // Show error message
      this.bll.toast.presentToast('Profile.messages.image-size', 2000, 'warn');
    } else {
      // Continue processing the image
      this.picture = base64Image;
      this.userData.picture = this.picture;
    }
  }

  async selectImage() {
    const actionSheet = await this.as.create({
      header: 'Select Image source',
      buttons: [{
        text: 'Load from Library',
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
    await actionSheet.present();
  }

  refreshProfile(): void {
    this.setProfileDetails();
    this.initProfile();
  }

  private initProfile(): void {
    this.bll.getUserProfile();
  }

  private createUserForm(): void {
    this.userForm = this.formBuilder.group({
      userName: ['', [Validators.required]],
      firstName: ['', [Validators.required]],
      lastName: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      location: ['', [Validators.required]],
      building: ['', [Validators.required]],
      floor: ['', [Validators.required]],
      language: ['', [Validators.required]],
      role: ['', [Validators.required]],
      companyName: ['', [Validators.required]],
      department: ['', [Validators.required]],
      unitOfTempInF: ['1', [Validators.required]]
    });
  }

  private createAccountDetailsForm(): void {
    this.accountForm = this.formBuilder.group({
      bookingRestrictionName: ['', [Validators.required]],
      lastLogin: ['', [Validators.required]],
      apiAccessToken: ['', [Validators.required]],
      auto_accept: []
    });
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

  private setProfileDetails(): void {
    this.accountForm.disable()
    if (!this.isMobileDevice) {
      this.accountForm.get('auto_accept').enable();
    }
    const userSub = this.bll.user$.subscribe((user: User) => {
      this.userData = user;

      if (!user) {
        return;
      }

      if (!user.picture?.includes('avuity.com')) {
        this.userData.picture = this.baseUrl + user.picture;
      }

      this.userForm.disable();

      if (this.userData.utype == 'internal') {
        this.userForm.get('firstName').enable();
        this.userForm.get('lastName').enable();
        this.userForm.get('unitOfTempInF').enable();
      }

      this.userForm.get('language').enable();

      this.userForm.get('userName').setValue(user.username);
      this.userForm.get('firstName').setValue(user.firstName);
      this.userForm.get('lastName').setValue(user.lastName);
      this.userForm.get('email').setValue(user.email);
      this.userForm.get('role').setValue(user.role);
      this.userForm.get('department').setValue(user.department);
      this.userForm.get('companyName').setValue(user.company);
      const unitOfTempInF = isUndefined(user.unitOfTempInF) ? '0' : `${user.unitOfTempInF}`;
      this.userForm.get('unitOfTempInF').setValue(unitOfTempInF);

      this.accountForm.get('bookingRestrictionName').setValue(user.bookingRestrictionName);
      const lastLogin = this._moment.utc(user.updated_at).local().format('MMM DD, YYYY hh:mm A');
      this.accountForm.get('lastLogin').setValue(lastLogin);
      this.accountForm.get('apiAccessToken').setValue(user.access_token);

      if (this.dashboardConfigForm) {
        const value = toBoolean(user.useCustomDash);
        this.dashboardConfigForm.get('useCustomDashboard').setValue(value);
      }

      this.autoAccept = user.optIn;
      this.selected = this.autoAccept;
    });
    this.addSubscription(userSub, 'userSub');

    if (this.isMobileDevice) {
      const locationSub = this.bll.locationDetails$.subscribe((location: LocationDetails) => {
        this.locationDetails = location;
        if (location) {
          this.userForm.get('location').setValue(location.location.locationName);
          this.userForm.get('building').setValue(location.building.buildingName);
          this.userForm.get('floor').setValue(location.floor.floorName);
        }
      });
      this.addSubscription(locationSub, 'locationSub');
    }
  }

  onAutoAcceptChange(e: any): void {
    this.selected = e.detail.value;
  }

  private base64ToBlob(base64String: string): Blob {
    const byteString = atob(base64String.split(',')[1]);
    const mimeString = base64String.split(',')[0].split(':')[1].split(';')[0];
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const uint8Array = new Uint8Array(arrayBuffer);

    for (let i = 0; i < byteString.length; i++) {
      uint8Array[i] = byteString.charCodeAt(i);
    }

    return new Blob([uint8Array], { type: mimeString });
  }

  updateProfileDetails(): void {
    if (this.isMobileDevice) {
      let picture: any;
      if (this.userData.picture.includes('avuity.com')) {
        picture = this.userData.picture.replace('avuity.com', '');
      } else {
        picture = this.base64ToBlob(this.userData.picture);
      }
      this.updateUserProfile(picture);
    } else {
      if (this.url != '') {
        this.updateUserProfile(this.url);
      }
    }
  }

  updateAccountDetails(): void {
    this.autoAccept = this.selected;
    this.updateUserProfile(this.url);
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
            await this.session.close();
            const isIntune = localStorage.getItem('isIntune');
            if (this.userData?.utype == 'office365' && isIntune == 'true') {
              const { IntuneMAM } = await import('@ionic-enterprise/intune'); // To avoid import on web
              const enrolled = await IntuneMAM.enrolledAccount()
              console.log('Enrolled Account   ', enrolled);
              try {
                await IntuneMAM.deRegisterAndUnenrollAccount(enrolled);
              } catch (error: any) {
                this.bll.toast.presentToast('Something went worng.', 4000);
              }
            }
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
    this.updateUserProfile(this.url);
  }

  private updateUserProfile(imgPath: string): void {
    const form = this.dashboardConfigForm;
    const useCustomDashboard = form && form.get('useCustomDashboard')?.value;
    this.bll.updateUserProfile(this.userForm, this.autoAccept, imgPath, useCustomDashboard);
  }

  viewAccessTokens(): void {
    this.dialog.open(AcessTokenComponent, {
      data: { UserId: this.userData.UserId },
      width: '50%',
      maxWidth: '500px',
      minHeight: '500px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

}
