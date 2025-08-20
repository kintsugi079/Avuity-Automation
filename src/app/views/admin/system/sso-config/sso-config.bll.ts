import { Injectable, Injector } from '@angular/core';
import moment from 'moment';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';

@Injectable()
export class SSOConfigBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  ssoConfig: any = {};

  constructor(injector: Injector) {
    super(injector);
  }

  getSSOConfig(): void {
    this.loadingSubject.next(true);
    const url: string = 'sso-config/view';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || {};
          if (data.keyExpirationDate) {
            data.keyExpirationDate = moment(data.keyExpirationDate).toDate();
          }
          this.ssoConfig = data;
        },
        error: this.errorFn
      }), 'ssoConfigSub');
  }

}
