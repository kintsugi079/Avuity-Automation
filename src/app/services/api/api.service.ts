import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ADMIN_API, KEY_API_PATH } from '../../utils/const';

/***
 * No need to add base url and token in this file. Base
 * url and token are  being handled in interceptors.
 */
@Injectable({
  providedIn: 'root'
})
export class ApiService {

  constructor(private http: HttpClient) {
    // Do nothing
  }

  private getOptions(admin: boolean): any | undefined {
    if (admin) {
      const param = {};
      param[KEY_API_PATH] = ADMIN_API;
      const headers = new HttpHeaders(param);
      return { headers };
    }
    return undefined;
  }

  get(url: string, admin?: boolean): Observable<any> {
    return this.http.get(url, this.getOptions(admin));
  }

  put(url: string, body: any, admin?: boolean): Observable<any> {
    return this.http.put(url, body, this.getOptions(admin));
  }

  post(url: string, body?: any, admin?: boolean): Observable<any> {
    return this.http.post(url, body, this.getOptions(admin));
  }

  delete(url: string, admin?: boolean): Observable<any> {
    return this.http.delete(url, this.getOptions(admin));
  }

}
