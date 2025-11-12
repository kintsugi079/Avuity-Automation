import { Injectable } from '@angular/core';
import { InAppBrowser, InAppBrowserOptions } from '@awesome-cordova-plugins/in-app-browser/ngx';
import { ModalController, NavController, PopoverController } from '@ionic/angular';
import { fromEvent, Subscription, take } from 'rxjs';
import { Destroyer } from '../../commons/destroyer';
import { getBaseURL } from '../../utils/utils';
import { ApiService } from '../api/api.service';
import { AppSettings } from '../app-settings/app-settings';
import { DeviceService } from '../device/device.service';
import { IdleService } from '../idle/idle.service';
import { MenuService } from '../menu/menu.service';
import { StorageService } from '../storage/storage.service';
import { SystemService } from '../system/system.service';

@Injectable({
  providedIn: 'root'
})
export class SessionService extends Destroyer {

  private timeoutSub: Subscription;

  private paramsSub: Subscription;

  private beforeUnloadSub: Subscription;

  private tabActivetdSub: Subscription;

  constructor(
    private api: ApiService,
    private menu: MenuService,
    private iab: InAppBrowser,
    private idle: IdleService,
    private nav: NavController,
    private system: SystemService,
    private device: DeviceService,
    private settings: AppSettings,
    private modalController: ModalController,
    private storage: StorageService,
    private popoverController: PopoverController
  ) {
    super();
    this.init();
  }

  private init(): void {
    if (!this.device.isRealMobile) {
      this.addSubscription(this.storage.user$.subscribe((user: any) => {
        if (user && !user?.disableSessionLogout) {
          this.subscribeParams();
        }
      }), 'userLoggedInSub');
    }
  }

  protected onDestroy(): void {
    this.stopTimer();
    super.onDestroy();
  }

  async close(): Promise<void> {
    this.stopTimer();
    const user: any = await this.storage.getUser();
    await this.logout(user?.utype);
  }

  private stopTimer(): void {
    if (this.paramsSub) {
      this.paramsSub.unsubscribe();
    }
    if (this.timeoutSub) {
      this.timeoutSub.unsubscribe();
      this.timeoutSub = null;
    }
    if (this.beforeUnloadSub) {
      this.beforeUnloadSub.unsubscribe();
    }
    if (this.tabActivetdSub) {
      this.tabActivetdSub.unsubscribe();
    }
    this.idle.stopTimer();
  }

  private async checkedLogout(): Promise<void> {
    if (this.menu.has('noAuth')) {
      return;
    }
    await this.closePopups();
    await this.closeModals();
    await this.close();
  }

  private async logout(utype: string): Promise<boolean> {
    if (this.isDestroyed) {
      return;
    }
    return new Promise(async (resolve, _reject) => {
      const user: any = await this.storage.getUser();
      if (!user) {
        this.clear(utype);
        resolve(false);
        return;
      }
      this.api.post('site/logout')
        .pipe(take(1))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const url = utype == 'internal' ? null : res.redirectUrl;
            this.clear(utype, url);
            resolve(true);
          },
          error: (_error: any) => {
            this.clear(utype);
            resolve(false);
          }
        });
    });
  }

  private clear(utype: string, redirectUrl?: string): void {
    this.storage.clearTokenAndUser().then(() => {
      this.storage.clearUser();
      this.storage.setLanguage(null);
      if (!redirectUrl) {
        this.navigateToOrganization();
        return;
      }
      if (redirectUrl.includes('@redirectUrl')) {
        const baseUrl = getBaseURL(false, false);
        redirectUrl = redirectUrl.replace('@redirectUrl', baseUrl);
      }
      if (!this.device.isRealMobile) {
        window.open(redirectUrl, '_self');
        return;
      }
      const isIntune = localStorage.getItem('isIntune');
      if (utype == 'office365' && isIntune == 'true') {
        return;
      }
      const options: InAppBrowserOptions = {
        location: 'no',
        hidden: 'no',
        zoom: 'no',
        hardwareback: 'yes',
        closebuttoncaption: 'Cancel',
        disallowoverscroll: 'no',
        toolbar: 'yes',
        enableViewportScale: 'no',
        allowInlineMediaPlayback: 'no',
        presentationstyle: 'pagesheet'
      };
      const browser = this.iab.create(redirectUrl, '_self', options);
      browser.on('loadstop')?.subscribe((event: any) => {
        if (event?.url?.includes('logoutsession')) {
          const to = setTimeout(() => {
            clearTimeout(to);
            if (this.isDestroyed) {
              return;
            }
            browser.close();
            this.navigateToOrganization();
          }, 2000);
        }
      });
    });
    this.storage.Url = null;
  }

  private navigateToOrganization(): void {
    this.nav.navigateRoot('organization', { replaceUrl: true });
  }

  // Returns time in second
  private getMaxIdleTime(): number {
    const maxIdleTime = this.system.maxIdleTime;
    return (maxIdleTime || 60) * 60; // Default 1 hour = 60 minutes
  }

  private subscribeParams(): void {
    if (this.timeoutSub) {
      return;
    }
    if (!this.settings.sessionAutoExpire) {
      return;
    }
    const time = this.settings.maxIdleTime;
    if (time) {
      this.configureTimer(time);
      return;
    }
    this.paramsSub = this.system.paramsLoaded$.subscribe(() => {
      const time: number = this.getMaxIdleTime();
      this.configureTimer(time);
    });
    this.addSubscription(this.paramsSub, 'paramsSub');
  }

  private configureTimer(timeOutSeconds: number): void {
    this.timeoutSub = this.idle.startWatching(timeOutSeconds)
      .subscribe(async (isTimedOut: boolean) => {
        if (!isTimedOut) {
          return;
        }
        const user: any = await this.storage.getUser();
        if (!user?.disableSessionLogout && sessionStorage.getItem('currentTabNo') == localStorage.getItem('lastActiveTabNo')) {
          this.checkedLogout();
        }
      });
    this.addSubscription(this.timeoutSub, 'timeoutSub');

    const tabCount = this.storage.getTabCount();
    if (tabCount && parseInt(tabCount) > 0) {
      this.storage.setTabCount(parseInt(tabCount) + 1);
    } else {
      this.storage.setTabCount(1);
      if (!sessionStorage.getItem('tabOpened')) {
        this.storage.getUser().then((user: any) => {
          if (user?.utype == 'oauth2') { // internal, oauth2, office365. default is oauth2
            this.checkedLogout();
          }
        });
      }
    }

    if (!sessionStorage.getItem('currentTabNo')) {
      sessionStorage.setItem('currentTabNo', this.storage.getTabCount().toString());
    }
    sessionStorage.setItem('tabOpened', 'true');

    this.beforeUnloadSub = fromEvent(window, 'beforeunload').subscribe(() => {
      const tabCount = this.storage.getTabCount();
      if (tabCount) {
        this.storage.setTabCount(parseInt(tabCount) - 1);
      }
    });
    this.tabActivetdSub = fromEvent(document, 'visibilitychange', { capture: false }).subscribe(async () => {
      if (document.hidden) {
        return;
      }
      const user: any = await this.storage.getUser();
      if (user) {
        return;
      }
      this.checkedLogout();
    });
    this.addSubscription(this.beforeUnloadSub, 'beforeUnloadSub');
    this.addSubscription(this.tabActivetdSub, 'tabActivetdSub');
  }

  private async closePopups(): Promise<void> {
    const top = await this.popoverController.getTop();
    top && await this.dismissAllPopups(top);
  }

  private dismissAllPopups(popup: HTMLIonPopoverElement): Promise<boolean> {
    return new Promise((resolve) => {
      popup.dismiss().then(async _res => {
        const newTop = await this.popoverController.getTop();
        if (newTop) {
          resolve(this.dismissAllPopups(newTop));
        } else {
          resolve(true);
        }
      });
    });
  }

  private async closeModals(): Promise<void> {
    const top = await this.modalController.getTop();
    top && await this.dismissAllModals(top);
  }

  private dismissAllModals(modal: HTMLIonModalElement): Promise<boolean> {
    return new Promise((resolve) => {
      modal.dismiss().then(async _res => {
        const newTop = await this.modalController.getTop();
        if (newTop) {
          resolve(this.dismissAllModals(newTop));
        } else {
          resolve(true);
        }
      });
    });
  }

}
