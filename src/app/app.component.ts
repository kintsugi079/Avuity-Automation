import { AfterViewInit, Component, CUSTOM_ELEMENTS_SCHEMA, Injector, NgZone, OnInit } from '@angular/core';
import { fromEvent } from 'rxjs';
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
import { Alert } from './views/modals/alert/alert.page';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { DomSanitizerPipe } from './pipes/dom-sanitizer/dom-sanitizer.pipe';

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

  windowWidth: number = window.innerWidth;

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

  get isMobile(): boolean {
    return !this.device.isMobileWeb && this.isMobileDevice;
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
    private popover: PopoverController,
    private remoteConfig: RemoteConfigProvider
  ) {
    super();
    this.isMobileDevice = this.device.isMobile();
  }

  async ngOnInit(): Promise<void> {

    this.i18n.setDefaultLang('en-US');

    await this.initialize();

    const isMobile = this.isMobile;
    if (isMobile) {
      this.checkForSelectedLanguage();
    }

    this.storage.getTheme().then((color: string) => {
      this.theme.setTheme(color || '#FF9A00');
    });

    this.storage.getLogo().then((x: string) => {
      this.logo = x;
    });

    if (isMobile) {
      const setStatusBarStyleLight = async () => {
        await StatusBar.setStyle({ style: Style.Light });
      };
      setStatusBarStyleLight();
      await this.remoteConfig.init();
    }

    // Add resize listener for menu state management
    this.addResizeListener();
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

    this.addSubscription(this.storage.user$.subscribe((user: any) => {
      this.firstName = user?.firstName;
      this.lastName = user?.lastName;
      this.email = user?.email;
      this.picture = user?.picture;
    }));

    if (this.isMobile) {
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
                this.router.navigateByUrl('/refresh', { skipLocationChange: true, replaceUrl: true },).then(() =>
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
    const popover = await this.popover.create({
      event,
      component: Alert,
      cssClass: 'popover-web',
      alignment: 'start',
      arrow: false
    });
    await popover.present();
  }

  private addResizeListener(): void {
    this.addSubscription(fromEvent(window, 'resize').subscribe((event: any) => {
      this.windowWidth = event.target.innerWidth;
      this.updateMenuState();
    }));
    // Initialize menu state
    this.updateMenuState();
  }

  private updateMenuState(): void {
    if (!this.isMobileDevice) {
      const enable = this.windowWidth >= 800;
      this.menu.enable(enable);
    }
  }

}
