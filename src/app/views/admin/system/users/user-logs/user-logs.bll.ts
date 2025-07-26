import { Injectable, Injector } from '@angular/core';
import { catchError, finalize, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { QueryParams } from '../users.model';


export interface UserLog {
  id?: string;
  dateTime?: string,
  username?: string,
  action?: string,
  data?: any,
  new?: string,
  old?: string
}


@Injectable()
export class UserLogssBll extends BaseBll {


  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private logs = new Subject<any>();
  public logs$ = this.logs.asObservable();

  constructor(injector: Injector
  ) {
    super(injector);
  }

  loadUserLogs(params: QueryParams) {

    this.loadingSubject.next(true)
    const url = this.appendFilters('user/logs?', params);
    return new Promise(async (resolve, reject) => {
      this.addSubscription(this.api
        .get(url)
        .pipe(
          take(1),
          finalize(() => this.loadingSubject.next(false)),
          catchError((error: any) => {
            reject(error);
            return throwError(() => error);
          }))
        .subscribe({
          next: (res) => {
            this.loadingSubject.next(false)
            this.logs.next(res);
            resolve(res.items)

          },
          error: this.errorFn
        }));
    });
  }

  getLogDetails(logId: string) {
    this.loadingSubject.next(true)
    const url = 'user/logs?LogId=' + logId;
    return new Promise(async (resolve, reject) => {
      this.addSubscription(this.api
        .get(url)
        .pipe(
          take(1),
          finalize(() => this.loadingSubject.next(false)),
          catchError((error: any) => {
            reject(error);
            return throwError(() => error);
          }))
        .subscribe({
          next: (res) => {
            this.loadingSubject.next(false)
            resolve(res.items)
          },
          error: this.errorFn
        }));
    });
  }

}
