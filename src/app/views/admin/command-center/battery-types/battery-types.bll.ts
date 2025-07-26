import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { BatteryType } from './battery-types.model';

@Injectable()
export class BatteryTypesBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private dataSubject = new Subject<BatteryType[]>();
  public data$ = this.dataSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadBatteryTypes(): void {
    this.loadingSubject.next(true);
    const url: string = 'battery-type-management/get-battery-types';
    this.addSubscription(this.api.get(url, true)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data: BatteryType[] = res?.items || [];
          this.dataSubject.next(data);
        }
      }), 'batteryTypesSub');
  }

  deleteBatteryType(type: BatteryType): void {
    this.loadingSubject.next(true);
    const url: string = `battery-type-management/delete-battery-type?batteryTypeId=${type.BatteryTypeId}`;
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
          this.loadBatteryTypes();
        },
        error: this.errorFn
      }), 'batteryTypeDeleteSub');
  }

}
