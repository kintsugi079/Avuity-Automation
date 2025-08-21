import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { NavController } from '@ionic/angular';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { DeviceService } from '../../../services/device/device.service';

@Injectable()
export class LoginBll extends BaseBll {

  private isMobileDevice: boolean;

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private errorSubject = new Subject<boolean>();
  isError$ = this.errorSubject.asObservable();

  constructor(
    injector: Injector,
    private nav: NavController,
    public device: DeviceService
  ) {
    super(injector);
    this.isMobileDevice = this.device.isMobile();
  }

  userLogin(formData: FormData): void {
    const redirectUrl = history.state.redirectUrl;
    this.errorSubject.next(false)
    this.loadingSubject.next(true);
    const url: string = 'user/login';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (res.statusCode == 200) {
              this.toast.presentToast('Auth.messages.login-success', 2000, 'success');
              res.user.role = res.roleName;
              res.user.bookingRestrictionName = res.bookingRestrictionName;
              this.storage.setUser(res.user).then(() => {
                // this.menu.updateMenu(true);
                if (this.isMobileDevice) {
                  if (redirectUrl && redirectUrl.includes('wayfinder-route/')) {
                    const url: string = redirectUrl.split('wayfinder-route/')[1];
                    let entryId: string;
                    if (url.includes('/')) {
                      entryId = url.split('/')[0];
                    } else {
                      entryId = url;
                    }
                    this.nav.navigateRoot('tabs/wayfinder-route', {
                      state: {
                        entryId: +entryId
                      }
                    })
                  } else if (this.storage.Url) {
                    if (this.storage.Url.includes('map/')) {
                      if (!isNaN(+this.storage.Url.split('map/')[1])) {
                        this.nav.navigateRoot(this.storage.Url);
                        return;
                      }
                    } else if (this.storage.Url.includes('wayfinder-route')) {
                      const url: string = this.storage.Url.split('wayfinder-route/')[1];
                      let entryId: any;
                      if (url.includes('/')) {
                        entryId = url.split('/')[0];
                      } else {
                        entryId = url;
                      }

                      this.nav.navigateRoot('tabs/wayfinder-route', {
                        state: {
                          entryId: +entryId
                        }
                      });
                    }
                  } else {
                    this.nav.navigateRoot('tabs/home', { replaceUrl: true });
                  }
                } else {
                  const route = redirectUrl || 'home';
                  this.nav.navigateRoot(route, { replaceUrl: true });
                }
              });
            }
          },
          error: (error: any) => {
            switch (error.status) {
              case HttpStatusCode.BadRequest:
              case HttpStatusCode.UnprocessableEntity:
                this.errorSubject.next(true);
                if (error.error?.message.includes('reset')) {
                  this.nav.navigateRoot('password-reset');
                  this.toast.presentToast(error.error?.message, 5000);
                } else {
                  this.toast.presentToast(error.error?.message);
                }
                break;
              case HttpStatusCode.TooManyRequests:
                this.errorSubject.next(true);
                this.toast.presentToast(error.error?.message);
                break;
              default:
                this.errorSubject.next(true);
                this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
                break;
            }
          }
        }), 'loginSub')
  }

}
