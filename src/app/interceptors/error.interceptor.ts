import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest,
  HttpStatusCode
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { NavController } from '@ionic/angular';
import { Observable, catchError, from, lastValueFrom, throwError } from 'rxjs';
import { LogService } from '../services/log/log.service';
import { StorageService } from '../services/storage/storage.service';
import { ToastService } from '../services/toast/toast.service';
import { ADMIN_API, KEY_API_PATH } from '../utils/const';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  private objConcat: any; // for log dump

  constructor(
    private storage: StorageService,
    private toast: ToastService,
    private nav: NavController,
    private log: LogService
  ) {
    // Do nothing
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return from(this.handle(req, next))
      .pipe(
        catchError((error: any) => {
          const status = error.status;
          if (!(error.error instanceof ErrorEvent)) {

            if (this.log.logDumpEnabled) {
              if (status >= 400 && status < 600) {
                const object = {};
                req.body?.forEach((value: any, key: string) => object[key] = value);
                const objBody = { body: JSON.stringify(object) };
                this.objConcat = Object.assign(this.objConcat, objBody);
                const objRequest = { Request: req };
                this.objConcat = Object.assign(this.objConcat, objRequest);
                const objResponse = { Response: error };
                this.objConcat = Object.assign(this.objConcat, objResponse);
                const myJSON = JSON.stringify(this.objConcat);
                const formData = new FormData();
                formData.append('log', myJSON);
                this.logDump(formData);
              }
            }

            if (status >= 400 && status < 500) {
              if (req.url.includes('access-roles') && status == HttpStatusCode.Unauthorized) {
                this.clearSession();
              } else if (this.isAdminApi(req) && (status == HttpStatusCode.Unauthorized || status == HttpStatusCode.Forbidden)) {
                this.nav.navigateRoot('login');
                const message: string = 'You are not allowed to perform this operation';
                this.toast.showSnackbar(message);
              } else if (status == HttpStatusCode.MethodNotAllowed) {
                this.toast.presentToast(error.error?.message, 4000);
              }
            } else if (status >= 500 && status < 600) {
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            }
          }
          return throwError(() => error);
        })
      );
  }

  private async handle(request: HttpRequest<any>, next: HttpHandler) {

    if (this.log.logDumpEnabled) {
      await this.storage.getUser().then((user) => {
        if (!(this.objConcat && Object.values(this.objConcat).includes(user))) {
          const objUser = { User: user };
          this.objConcat = objUser;
        }
      });
      await this.storage.getBuildingFloor().then((b) => {
        const arr = Object.values(this.objConcat);
        if (!arr.includes(b?.building) && !arr.includes(b?.floor)) {
          const objBuilding = { defaultBuilding: b?.building };
          const objFloor = { defaultFloor: b?.floor };
          this.objConcat = Object.assign(this.objConcat, objBuilding, objFloor);
        }
      });
      await this.storage.getSelectedLanguage().then((l) => {
        if (!Object.values(this.objConcat).includes(l)) {
          const obj = { language: l };
          this.objConcat = Object.assign(this.objConcat, obj);
        }
      });
      const organization = this.storage.organization;
      if (!Object.values(this.objConcat).includes(organization)) {
        const obj = { organization };
        this.objConcat = Object.assign(this.objConcat, obj);
      }
      const deviceInfo = this.log.getDeviceInfo();
      if (!Object.values(this.objConcat).includes(deviceInfo)) {
        const obj = { deviceInfo };
        this.objConcat = Object.assign(this.objConcat, obj);
      }
    }

    const handle$ = next.handle(request);
    return await lastValueFrom(handle$);
  }

  private isAdminApi(req: HttpRequest<any>): boolean {
    return req.headers.get(KEY_API_PATH) == ADMIN_API;
  }

  private logDump(data: any): void {
    this.log.logDump(data);
  }

  private clearSession(): void {
    this.storage.clearTokenAndUser().then(() => {
      this.storage.clearUser();
      this.storage.setLanguage(null);
      this.nav.navigateRoot('organization');
    });
  }

}
