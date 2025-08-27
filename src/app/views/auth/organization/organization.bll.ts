import { Injectable, Injector } from '@angular/core';
import { InAppBrowser, InAppBrowserOptions } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { App } from '@capacitor/app';
import { LoadingController, ModalController, NavController } from '@ionic/angular';
import { catchError, finalize, firstValueFrom, Subject, take, throwError } from 'rxjs';
import { environment as env } from '../../../../environments/environment';
import { BaseBll } from '../../../commons/base.bll';
import { Language } from '../../../commons/i18n.model';
import { DeviceService } from '../../../services/device/device.service';
import { I18nService } from '../../../services/i18n/i18n.service';
import { ThemeService } from '../../../services/theme/theme.service';
import { SelectLanguagePage } from '../../modals/select-language/select-language.page';

@Injectable()
export class OrganizationBll extends BaseBll {

  private loadingEl: HTMLIonLoadingElement;

  private useSystemBrowser: boolean = true; // default true

  private url: string;

  private authUrl: string;

  redirectUrl: string;

  isMobileDevice: boolean;

  loginType: string;

  isInternal: boolean;

  isIntune: boolean;

  get isOffice365(): boolean {
    return !this.isIntune && this.loginType == 'o365';
  }

  get isGoogle(): boolean {
    return this.loginType == 'google';
  }

  get isOAuth2(): boolean {
    return this.loginType == 'oauth2';
  }

  get isOkta(): boolean {
    return this.loginType == 'okta';
  }

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private logoSubject = new Subject<string>();
  logo$ = this.logoSubject.asObservable();

  constructor(
    injector: Injector,
    private i18n: I18nService,
    private iab: InAppBrowser,
    private nav: NavController,
    private theme: ThemeService,
    private device: DeviceService,
    private modalController: ModalController,
    private loader: LoadingController
  ) {
    super(injector);
    this.init();
  }

  private init(): void {
    this.isMobileDevice = this.device.isMobile();
    App.addListener('appStateChange', async ({ isActive }) => {
      if (!isActive && !this.isDestroyed) {
        await this.dismissLoading();
      }
    });
    this.addSubscription(this.route.queryParams.subscribe(params => {
      this.redirectUrl = params['redirect'];
    }));
  }

  protected async onDestroy(): Promise<void> {
    await this.dismissLoading();
    super.onDestroy();
  }

  getSocialLogin(): void {
    delete this.url;
    delete this.authUrl;
    delete this.isIntune;
    this.useSystemBrowser = true;
    this.loadingSubject.next(true);
    const url: string = 'user/get-app-login';
    this.addSubscription(
      this.api.get(url)
        .pipe(
          take(1),
          finalize(() => this.loadingSubject.next(false)),
          catchError(err => {
            this.toast.presentToast('Auth.messages.no-organization-found', 2000);
            return throwError(() => err);
          })).subscribe((res: any) => {
            if (res.statusCode == 200) {
              const data = res.data;
              this.useSystemBrowser = data.system_browser == 1;
              const state = this.device.isRealMobile ? 'mapp' : 'vuspace2';
              this.loginType = res.type;
              switch (this.loginType) {
                case 'google':
                  this.url = `https://accounts.google.com/signin/oauth/identifier?client_id=${data.clientId}&response_type=code&redirect_uri=${data.redirect_uri}&xoauth_displayname=VuSpace&scope=https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fuserinfo.profile%20https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fuserinfo.email%20https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fcalendar%20https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fcalendar.events&state=${state}&o2v=2&as=Nxsp-APqFmZykEYYSDqSNQ&flowName=GeneralOAuthFlow&access_type=offline&prompt=consent`;
                  break;

                case 'o365':
                  if (this.useSystemBrowser && this.isMobileDevice) {
                    const redirect: string = this.device.isIOS ? env.ios_redirect : env.android_redirect;
                    this.url = `https://login.microsoftonline.com/${data.tenant_id}/oauth2/v2.0/authorize?client_id=${data.client_id}&response_type=code&redirect_uri=${redirect}&xoauth_displayname=VuSpace&scope=https%3A%2F%2Fgraph.microsoft.com%2F.default&state=${state}&sso_reload=true`;
                  } else {
                    this.url = `https://login.microsoftonline.com/${data.tenant_id}/oauth2/v2.0/authorize?client_id=${data.client_id}&response_type=code&redirect_uri=${data.redirect_uri}&xoauth_displayname=VuSpace&scope=https%3A%2F%2Fgraph.microsoft.com%2F.default&state=${state}&sso_reload=true`;
                  }
                  this.isIntune = data.intune_app == 1 && this.isMobileDevice;
                  localStorage.setItem('isIntune', `${this.isIntune}`);
                  break;

                case 'okta':
                case 'oauth2':
                  this.authUrl = data.oauth_url;
                  break;

                case 'internal':
                  this.navigateToLogin();
                  break;

                default:
                  break;
              }
              this.isInternal = true;
            }
          }), 'socialLoginSub');
  }

  navigateToLogin(): void {
    this.nav.navigateRoot('login', {
      state: {
        redirectUrl: this.redirectUrl,
        type: this.loginType
      }
    });
  }

  /*********************  MSAL / Intune Login ****************/
  async onMsalLogin(): Promise<void> {

    if (this.useSystemBrowser) {
      // Use system browser for MSAL login
      this.onSocialLogin();
      return;
    }

    try {
      const { IntuneMAM } = await import('@ionic-enterprise/intune'); // To avoid import on web
      // Proceed with user authentication
      await this.presentLoading();
      const enrolled = await IntuneMAM.enrolledAccount(); // Check if already enrolled
      if (!enrolled.upn) {
        await IntuneMAM.loginAndEnrollAccount();
        await this.generateAccessToken(IntuneMAM);
      }
    } catch (_) {
      this.toast.presentToast('Login failed. Try again.', 4000);
      await this.dismissLoading();
    }
  }

  private async generateAccessToken(IntuneMAM: any): Promise<void> {
    const enrolled = await IntuneMAM.enrolledAccount(); // Check if already enrolled
    let authInfo: any;
    try {
      authInfo = await IntuneMAM.acquireTokenSilent({
        scopes: ['https://graph.microsoft.com/.default'],
        upn: enrolled.upn,
        forceRefresh: false
      });
    } catch (_) {
      // If silent login fails, force interactive login
      authInfo = await IntuneMAM.acquireToken({
        scopes: ['https://graph.microsoft.com/.default']
      });
      this.toast.presentToast('Login failed. Try again.', 4000);
      await this.dismissLoading();
    }

    if (this.isDestroyed) {
      return;
    }

    const user = await this.getMSALUserInfo(authInfo.accessToken);
    this.storage.setUser(user); // Navigate user to home after login
    this.nav.navigateRoot('tabs/home');
  }

  private async presentLoading(): Promise<void> {
    this.loadingEl = await this.loader.create({
      message: 'Loading...',
      spinner: 'crescent',
      duration: 6000
    });
    await this.loadingEl.present();
  }

  private async dismissLoading(): Promise<void> {
    if (this.loadingEl) {
      await this.loadingEl.dismiss();
    }
  }
  /*********************  MSAL / Intune Login End  ****************/

  onSocialLogin(): void {

    if (this.isOAuth2 || this.isOkta) {
      if (this.authUrl) {
        window.open(this.authUrl, '_self');
      }
      return;
    }

    if (!this.device.isRealMobile) {
      window.open(this.url, '_self');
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
    const browser = this.iab.create(this.url, '_blank', options);
    browser.on('loaderror')?.subscribe((_event: any) => {
      this.loadingSubject.next(false);
      browser.close();
    });
    browser.on('loadstop')?.subscribe((_event: any) => {
      browser.executeScript({ code: `document.getElementsByTagName('html')[0].innerHTML` }).then((value: string) => {
        if (value) {
          const html = value[0].split('<body>')[1];
          const body = html.split('</body>')[0];
          const user = JSON.parse(body).user;
          browser.close();
          this.loadingSubject.next(false);
          this.storage.setUser(user);
          this.nav.navigateRoot('tabs/home');
        } else {
          browser.close();
          this.modalController.dismiss();
        }
        this.loadingSubject.next(false);
        if (this.redirectUrl) {
          this.nav.navigateRoot('tabs/home');
        }
      });
    });
  }

  async loadBrandInfo(org: string): Promise<void> {
    this.isInternal = false;
    this.logoSubject.next(null);
    this.loadingSubject.next(true);
    const url: string = `brand-info?client=${org}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (res.statusCode == 200) {
            const item = res.items[0];
            const primaryColor = item.color;
            this.storage.setTheme(primaryColor);
            this.storage.setSupportLink(item.supportConfigLink);
            this.storage.setSupportEmail(item.supportConfigEmail);
            const logo = item.mainLogo ?
              `data:${item.brandMainLogoImgType};base64,${item.mainLogo}` :
              '../assets/logos/avuity-logo2.png';
            this.logoSubject.next(logo);
            this.storage.setLogo(logo);
            if (primaryColor) {
              this.theme.setTheme(primaryColor);
            }
            this.i18n.storeLanguages(res.languages);
            if (this.isMobileDevice) {
              this.checkForSelectedLanguage();
            }
          }
        },
        error: this.errorFn
      }), 'brandInfoSub');
  }

  private checkForSelectedLanguage(): void {
    this.storage.getLanguage().then(async (lang: Language) => {
      if (!lang) {
        const modal = await this.modalController.create({
          component: SelectLanguagePage
        });
        return await modal.present();
      } else {
        this.i18n.setDefaultLang(lang.TranslationFile);
      }
    });
  }

  private async getMSALUserInfo(accessToken: any) {
    this.isInternal = false;
    this.logoSubject.next(null);
    this.loadingSubject.next(true);
    const url: string = `user/msalauth?accessToken=${accessToken}`;
    try {
      const res = await firstValueFrom(this.api.get(url).pipe(take(1)));
      if (res.statusCode == 200) {
        this.loadingSubject.next(false);
        return res.user; // Now it properly returns the user details
      }
      this.loadingSubject.next(false);
      return null;
    } catch (err: any) {
      this.loadingSubject.next(false);
      switch (err.status) {
        case 400:
          this.toast.presentToast(err.error?.message || 'Bad request', 2000);
          break;
        default:
          this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
          break;
      }
      return null;
    }
  }

}
