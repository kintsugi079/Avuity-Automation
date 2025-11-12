import {
  HttpEvent,
  HttpHandler,
  HttpInterceptor,
  HttpRequest
} from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, from, lastValueFrom } from 'rxjs';
import { environment as env } from '../../environments/environment';
import { StorageService } from '../services/storage/storage.service';
import { ADMIN_API, KEY_API_PATH } from '../utils/const';
import { getOrganization } from '../utils/utils';

@Injectable()
export class HttpRequestInterceptor implements HttpInterceptor {

  // Calls that does not require Authorization headers will 
  // be added in the if condition e.g login/signup etc.
  private readonly paths: string[] = [
    'login',
    'register',
    'log-dump',
    'brand-info',
    'request-password-reset',
    'assets/language',
    'way-finder/get-routes',
    'way-finder/get-area',
    'way-finder/map-data',
    'way-finder/get-floor',
    'way-finder/get-building-floor'
  ];

  constructor(private storage: StorageService) {
    // Do nothing
  }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return from(this.handle(req, next));
  }

  private async handle(req: HttpRequest<any>, next: HttpHandler) {
    const user: any = await this.storage.getUser();
    if (!user && req.url.includes('access-roles')) {
      return;
    }
    const url = this.getAbsoluteUrl(req);
    const auth = this.addAuthHeader(req, user);
    const update = { url };
    if (auth) {
      update['setHeaders'] = { Authorization: `Bearer ${user.auth_key}` };
    }
    const request = req.clone(update);
    const handle$ = next.handle(request);
    return await lastValueFrom(handle$);
  }

  private getAbsoluteUrl(req: HttpRequest<any>) {
    if (req.url.startsWith('http')) {
      return req.url;
    }
    const url = this.isAdminApi(req) ? env.adminApiURL : env.apiURL;
    const organization = this.storage.organization;
    const orgz = (req.url.includes('assets/language') && !organization) ? 'sqa' : (organization || getOrganization());
    return `${url.replace('organization', orgz)}${req.url}`;
  }

  private addAuthHeader(req: HttpRequest<any>, user: any): boolean {
    if (!user?.auth_key) {
      return false;
    }
    if (this.isAdminApi(req)) {
      return true;
    }
    const url = req.url.split('?')[0];
    return this.paths.every((x: string) => !url.endsWith(x));
  }

  private isAdminApi(req: HttpRequest<any>): boolean {
    return req.headers.get(KEY_API_PATH) == ADMIN_API;
  }

}
