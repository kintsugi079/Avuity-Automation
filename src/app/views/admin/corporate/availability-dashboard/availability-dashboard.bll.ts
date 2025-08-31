import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Group } from './availability-dashboard.model';

@Injectable()
export class AvailabilityDashboardBll extends BaseBll {

  // Array of columns i.e. 'floor' and AvailabilityGroupIds
  columns: string[] = [];

  data: any = {};

  errorMessage: string;

  get buildingName(): string {
    return this.data.buildingName;
  }

  get dataSource(): any[] {
    return this.data.floors || [];
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadData(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `availability-dashboard/get-availability-dashboard?buildingId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(
        take(1),
        finalize(() => this.loadingSubject.next(false)),
        catchError((error: any) => {
          this.errorMessage = error.error?.message;
          return throwError(() => error);
        })
      )
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.columns = ['floor', ...res.groups.map((x: Group) => String(x.AvailabilityGroupId))];
          this.data = res;
        },
        error: this.errorFn
      }), 'loadDataSub');
  }

}
