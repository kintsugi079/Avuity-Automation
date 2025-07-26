import { HttpStatusCode } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NavController } from '@ionic/angular';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { DeviceService } from '../../../services/device/device.service';
import { MenuService } from '../../../services/menu/menu.service';
import { StorageService } from '../../../services/storage/storage.service';
import { ToastService } from '../../../services/toast/toast.service';

@Injectable()
export class LoginBll {

  isMobileDevice: boolean;

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isError: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    private api: ApiService,
    private storage: StorageService,
    private toast: ToastService,
    private nav: NavController,
    private device: DeviceService,
    private menu: MenuService
  ) {
    this.isMobileDevice = this.device.isMobile();
  }

  //#region Actions/Mutations

  public async userLogin(formData: FormData, redirectUrl) {
    this.isError.next(false)
    this.isLoading.next(true);
    const url: string = 'user/login';
    this.api.post(url, formData).pipe(take(1)).subscribe((res: any) => {
      if (res.statusCode == 200) {
        this.toast.presentToast('Auth.messages.login-success', 2000, 'success');
        res.user.role = res.roleName;
        res.user.bookingRestrictionName = res.bookingRestrictionName;
        this.storage.setUser(res.user).then(() => {
          this.menu.initPages(true);
          if (this.isMobileDevice) {
            if (redirectUrl && redirectUrl.includes('wayfinder-route/')) {
              let url: string = redirectUrl.split('wayfinder-route/')[1];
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
            }
            else if (this.storage.Url) {
              if (this.storage.Url.includes('map/')) {
                if (!isNaN(+this.storage.Url.split('map/')[1])) {
                  this.nav.navigateRoot(this.storage.Url);
                  return;
                }
              } else if (this.storage.Url.includes('wayfinder-route')) {
                let url: string = this.storage.Url.split('wayfinder-route/')[1];
                let entryId
                if (url.includes('/')) {
                  entryId = url.split('/')[0]
                } else entryId = url

                this.nav.navigateRoot('tabs/wayfinder-route', {
                  state: {
                    entryId: +entryId
                  }
                })
              }
            }
            else {
              this.nav.navigateRoot('tabs/home')
            }
          }
          else {
            this.nav.navigateRoot('home');
          }
        });
      }
    },
      (error: any) => {
        switch (error.status) {
          case HttpStatusCode.BadRequest:
          case HttpStatusCode.UnprocessableEntity:
            this.isError.next(true);
            if (error.error?.message.includes('reset')) {
              this.nav.navigateRoot('password-reset');
              this.toast.presentToast(error.error?.message, 5000);
            } else {
              this.toast.presentToast(error.error?.message);
            }
            break;
          case HttpStatusCode.TooManyRequests:
            this.toast.presentToast(error.error?.message);
            break;
          default:
            this.isError.next(true);
            this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
            break;
        }
      });
    this.isLoading.next(false);
  }
  //#endregion Actions/Mutations

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isError$(): Observable<boolean> {
    return this.isError.asObservable();
  }
  //#endregion Observable Getters

}
