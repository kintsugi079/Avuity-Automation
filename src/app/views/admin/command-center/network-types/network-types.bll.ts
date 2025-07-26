import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { NetworkType } from './network-types.model';

@Injectable()
export class NetworkTypesBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private dataSubject = new Subject<NetworkType[]>();
  public data$ = this.dataSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadNetworkTypes(): void {
    this.loadingSubject.next(true);
    const url: string = 'network-type-management/get-network-types';
    this.addSubscription(this.api.get(url, true)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data: NetworkType[] = res?.items || [];
          this.dataSubject.next(data);
        }
      }), 'networkTypesSub');
  }

  deleteNetworkType(type: NetworkType): void {
    this.loadingSubject.next(true);
    const url: string = `network-type-management/delete-network-type?networkTypeId=${type.NetworkTypeId}`;
    this.addSubscription(this.api.get(url, true)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.loadNetworkTypes();
        },
        error: this.errorFn
      }), 'networkTypeDeleteSub');
  }

}
