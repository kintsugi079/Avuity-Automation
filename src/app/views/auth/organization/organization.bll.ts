import { Injectable, Injector } from '@angular/core';
import { InAppBrowser, InAppBrowserOptions } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { LoadingController, ModalController, NavController } from '@ionic/angular';
import { BehaviorSubject, catchError, finalize, firstValueFrom, Subject, take, throwError } from 'rxjs';
import { environment as env } from '../../../../environments/environment';
import { BaseBll } from '../../../commons/base.bll';
import { Language } from '../../../commons/i18n.model';
import { DeviceService } from '../../../services/device/device.service';
import { I18nService } from '../../../services/i18n/i18n.service';
import { ThemeService } from '../../../services/theme/theme.service';
import { SelectLanguage } from '../../modals/select-language/select-language';

@Injectable()
export class OrganizationBll extends BaseBll {

  isMobileDevice: boolean;

  busy: boolean;

  private useSystemBrowser: boolean = true; // default true

  private url: string;

  private oAuthUrl: string;

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private isInternal = new Subject<boolean>();
  isInternal$ = this.isInternal.asObservable();

  private isOffice365 = new BehaviorSubject<boolean>(false);
  isOffice365$ = this.isOffice365.asObservable();

  private isIntune = new BehaviorSubject<boolean>(false);
  isIntune$ = this.isIntune.asObservable();

  private isGoogle = new BehaviorSubject<boolean>(false);
  isGoogle$ = this.isGoogle.asObservable();

  private isOAuth2 = new BehaviorSubject<boolean>(false);
  isOAuth2$ = this.isOAuth2.asObservable();

  private logoSubject = new Subject<string>();
  logo$ = this.logoSubject.asObservable();

  loginType = new BehaviorSubject<string>(null);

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
    this.isMobileDevice = this.device.isMobile();
  }

  getSocialLogin(): void {
    this.loadingSubject.next(true);
    const url: string = 'user/get-app-login';
    this.addSubscription(
      this.api.get(url)
        .pipe(
          take(1),
          finalize(() => this.loadingSubject.next(false)),
          catchError(err => {
            this.toast.presentToast('Auth.messages.no-organization-found', 2000);
            this.isInternal.next(false);
            return throwError(() => err);
          })).subscribe((res) => {
            if (res.statusCode == 200) {
              this.useSystemBrowser = res.data.system_browser == 1;
              const state = this.device.isRealMobile ? 'mapp' : 'vuspace2';
              this.storage.setAppLogin(res);
              const type: string = res.type;
              this.loginType.next(type);
              switch (type) {
                case 'google':
                  this.url = `https://accounts.google.com/signin/oauth/identifier?client_id=${res.data.clientId}&response_type=code&redirect_uri=${res.data.redirect_uri}&xoauth_displayname=VuSpace&scope=https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fuserinfo.profile%20https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fuserinfo.email%20https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fcalendar%20https%3A%2F%2Fwww.googleapis.com%2Fauth%2Fcalendar.events&state=${state}&o2v=2&as=Nxsp-APqFmZykEYYSDqSNQ&flowName=GeneralOAuthFlow&access_type=offline&prompt=consent`;
                  this.isGoogle.next(true);
                  break;

                case 'o365':
                  if (this.useSystemBrowser && this.isMobileDevice) {
                    const redirect: string = this.device.isIOS ? env.ios_redirect : env.android_redirect;
                    this.url = `https://login.microsoftonline.com/${res.data.tenant_id}/oauth2/v2.0/authorize?client_id=${res.data.client_id}&response_type=code&redirect_uri=${redirect}&xoauth_displayname=VuSpace&scope=https%3A%2F%2Fgraph.microsoft.com%2F.default&state=${state}&sso_reload=true`;
                  } else {
                    this.url = `https://login.microsoftonline.com/${res.data.tenant_id}/oauth2/v2.0/authorize?client_id=${res.data.client_id}&response_type=code&redirect_uri=${res.data.redirect_uri}&xoauth_displayname=VuSpace&scope=https%3A%2F%2Fgraph.microsoft.com%2F.default&state=${state}&sso_reload=true`;
                  }
                  if (res.data.intune_app == 1 && this.isMobileDevice) {
                    localStorage.setItem('isIntune', 'true');
                    this.isOffice365.next(false);
                    this.isIntune.next(true);
                  } else {
                    localStorage.setItem('isIntune', 'false');
                    this.isOffice365.next(true);
                    this.isIntune.next(false);
                  }
                  break;

                case 'oauth2':
                  this.isOAuth2.next(true);
                  this.oAuthUrl = res.data.oauth_url;
                  break;

                case 'internal':
                  this.isInternal.next(true);
                  this.navigateToLogin();
                  break;

                default:
                  break;
              }
              this.isInternal.next(true);
            }
          }), 'socialLoginSub');
  }

  navigateToLogin(): void {
    this.nav.navigateRoot('login', {
      state: {
        redirectUrl: this.route.snapshot.queryParamMap.get('redirect'),
        type: this.loginType.getValue()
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
      this.busy = true;
      // Proceed with user authentication
      this.presentLoading();
      let enrolled = await IntuneMAM.enrolledAccount(); // Check if already enrolled
      if (!enrolled.upn) {

        await IntuneMAM.loginAndEnrollAccount();
        this.storage.setMsalStatus('true');

        await this.generateAccessToken(IntuneMAM);
      }
    } catch (err) {
      this.toast.presentToast('Login failed. Try again.', 4000);
      this.dismissLoading();
    }

    this.busy = false;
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
    } catch (errors) {
      // If silent login fails, force interactive login
      authInfo = await IntuneMAM.acquireToken({
        scopes: ['https://graph.microsoft.com/.default'],
      });
      this.toast.presentToast('Login failed. Try again.', 4000);
      this.dismissLoading();
    }

    const user = await this.getMSALUserInfo(authInfo.accessToken);
    this.busy = false;
    this.storage.setUser(user); // Navigate user to home after login
    this.nav.navigateRoot('tabs/home');
    this.dismissLoading();
  }

  private async dismissLoading(): Promise<void> {
    try {
      const topLoader = await this.loader.getTop(); // Get active loader
      if (topLoader) {
        await topLoader.dismiss();
      } else {
        console.warn('No active loader to dismiss');
      }
    } catch (error) {
      console.error('Error dismissing loader:', error);
    }
  }

  private async presentLoading(): Promise<void> {
    const loading = await this.loader.create({
      message: 'Loading...',
      spinner: 'crescent', // Automatically dismiss after 2 seconds
    });
    await loading.present();
  }
  /*********************  MSAL / Intune Login End  ****************/

  onSocialLogin(): void {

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

        const redirectUrl: string = this.route.snapshot.queryParamMap.get('redirect');
        if (redirectUrl) {
          this.nav.navigateRoot('tabs/home');
        }
      });
    });
  }

  onOAuthLogin(): void {
    window.open(this.oAuthUrl, '_self');
  }

  async loadBrandInfo(org: string): Promise<void> {
    this.isInternal.next(false);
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
            if (primaryColor) {
              this.storage.setTheme(primaryColor);
              this.theme.setTheme(primaryColor);
            }
            this.storage.setSupportLink(item.supportConfigLink);
            this.storage.setSupportEmail(item.supportConfigEmail);
            const logo = item.mainLogo ?
              `data:${item.brandMainLogoImgType};base64,${item.mainLogo}` :
              '../assets/logos/avuity-logo2.png';
            this.logoSubject.next(logo);
            this.storage.setLogo(logo);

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
          component: SelectLanguage
        });
        return await modal.present();
      } else {
        this.i18n.setDefaultLang(lang.TranslationFile);
      }
    });
  }

  private async getMSALUserInfo(accessToken: any) {
    this.isInternal.next(false);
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
