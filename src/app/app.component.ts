import { AfterViewInit, Component, Injector, NgZone, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { NavController, PopoverController } from '@ionic/angular';
import { environment as env } from '../environments/environment';
import { Destroyer } from './commons/destroyer';
import { Language } from './commons/i18n.model';
import { AlertService } from './services/alerts/alerts.service';
import { DeviceService } from './services/device/device.service';
import { I18nService } from './services/i18n/i18n.service';
import { IconService } from './services/icon/icon.service';
import { PageView } from './services/menu/menu.pages';
import { MenuService } from './services/menu/menu.service';
import { SessionService } from './services/session/session.service';
import { StorageService } from './services/storage/storage.service';
import { ThemeService } from './services/theme/theme.service';
import { RemoteConfigProvider } from './services/version-control/version-control.service';
import { getAbsoluteUrl, getOrganization, mailto } from './utils/utils';
import { AlertPage } from './views/modals/alert/alert.page';

@Component({
  standalone: false,
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  providers: [IconService]
})
export class AppComponent extends Destroyer implements OnInit, AfterViewInit {

  isMobileDevice: boolean;

  firstName: string;

  lastName: string;

  email: string;

  picture: string;

  logo: string;

  private _alert: AlertService;
  private get alert(): AlertService {
    if (!this._alert) {
      this._alert = this.inj.get(AlertService);
    }
    return this._alert;
  }

  private _menu: MenuService;
  get menu(): MenuService {
    if (!this._menu) {
      this._menu = this.inj.get(MenuService);
    }
    return this._menu;
  }

  get isCommandCenter(): boolean {
    return location.href.search('#/admin') != -1;
  }

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  get isRealMobile(): boolean {
    return this.device.isRealMobile;
  }

  get alertCount(): string {
    return this.alert.alertCount;
  }

  constructor(
    private zone: NgZone,
    private inj: Injector,
    private router: Router,
    private i18n: I18nService,
    private icon: IconService,
    private nav: NavController,
    private theme: ThemeService,
    private device: DeviceService,
    private session: SessionService,
    private storage: StorageService,
    private remoteConfig: RemoteConfigProvider,
    private popoverController: PopoverController
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  async ngOnInit(): Promise<void> {

    // Need this subscription as soon as app initialized
    this.addSubscription(this.storage.user$.subscribe((user: any) => {
      this.firstName = user?.firstName;
      this.lastName = user?.lastName;
      this.email = user?.email;
      this.picture = user?.picture;
    }));

    this.i18n.setDefaultLang('en-US');

    const theme = await this.storage.getTheme();
    this.theme.setTheme(theme);

    await this.initialize();

    const isRealMobile = this.isRealMobile;
    if (isRealMobile) {
      this.checkForSelectedLanguage();
    }

    this.storage.getLogo().then((x: string) => {
      this.logo = x;
    });

    if (isRealMobile) {

      document.documentElement.style.setProperty('--ion-safe-area-top', '40px');
      document.documentElement.style.setProperty('--ion-safe-area-bottom', '40px');

      const setStatusBarStyleLight = async () => {
        await StatusBar.setStyle({ style: Style.Light });
      };
      await setStatusBarStyleLight();
      await this.remoteConfig.init();
    }
  }

  ngAfterViewInit(): void {
    const url = window.location.href;
    if (this.isMobileDevice) {
      if (url.includes('map/')) {
        const floorId: string = url.split('map/')[1];
        this.nav.navigateRoot('tabs/map/' + floorId);
      }
    }
  }

  private checkForSelectedLanguage(): void {
    this.storage.getLanguage().then((lang: Language) => {
      if (lang) {
        this.i18n.setDefaultLang(lang.TranslationFile);
      }
    });
  }

  private updateOrganization(orgz: string): void {
    this.storage.organization = orgz;
    this.storage.baseUrl = env.baseURL.replace('organization', orgz);
  }

  private async initialize(): Promise<void> {

    this.icon.addIcons();

    const orgz = (await this.storage.getOrganization()) || getOrganization();
    this.updateOrganization(orgz);

    this.addSubscription(this.storage.org$.subscribe((orgz: string) => {
      this.updateOrganization(orgz);
    }));

    this.addSubscription(this.storage.logo$.subscribe((res: string) => {
      this.logo = res;
    }));

    if (this.isRealMobile) {
      Capacitor.addListener('App', 'appUrlOpen', (data: any) => {
        console.log('App URL Opened:', data);
        if (data) {
          if (data.url) {
            if (data.url.includes('map/')) {
              let floorId: string = data.url.split('map/')[1];
              this.zone.run(() => {
                const url = 'tabs/map/' + floorId;
                this.storage.Url = url;
                this.nav.navigateRoot(url);
              });
            }
            else if (data.url.includes('MQR-')) {
              let locationId: string = data.url.split('MQR-')[1];
              this.zone.run(() => {
                this.nav.navigateRoot('tabs/home/' + locationId);
              });
            }
            else if (data.url.includes('wayfinder-route')) {
              let entryId: string;
              let url: string = data.url.split('wayfinder-route/')[1];
              if (url.includes('/')) {
                entryId = url.split('/')[0]
              } else {
                entryId = url
              }
              this.storage.Url = 'tabs/wayfinder-route/' + entryId;
              this.zone.run(() => {
                this.router.navigateByUrl('/refresh', { skipLocationChange: true, replaceUrl: true }).then(() =>
                  this.nav.navigateRoot('tabs/wayfinder-route/' + entryId));
              });
            }
          }
        }
      });
    }
  }

  logout(): void {
    this.session.close();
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

  navigateToPage(url: string): void {
    this.menu.changePage(url);
  }

  getPageLink(page: PageView): string {
    const url = page.url;
    return this.getLink(url);
  }

  getLink(url: string): string {
    return getAbsoluteUrl(url);
  }

  async openAlerts(event: any) {
    this.alert.refreshAlertCount();
    const popover = await this.popoverController.create({
      event,
      component: AlertPage,
      cssClass: 'popover-web',
      alignment: 'start',
      arrow: false
    });
    await popover.present();
  }

}
