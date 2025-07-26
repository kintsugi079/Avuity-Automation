import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseReportBll } from '../base.report.bll';
import { BookingsResponse, QueryParams } from './user-bookings.model';

@Injectable()
export class UserBookingsBll extends BaseReportBll {

  readonly maxDate: Date = new Date();

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private userBookingsSubject = new Subject<BookingsResponse>();
  public userBookings$ = this.userBookingsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadUserBookings(params: QueryParams): void {
    this.loadingSubject.next(true);
    let url = 'user/ajax-bookings?';
    url = this.appendFilters(url, params);
    const isExport = params.is_export == 1;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe((response: any) => {
        if (this.isDestroyed) {
          return;
        }
        this.userBookingsSubject.next({ response, isExport });
      }), isExport ? 'exportUserBookings' : 'getUserBookings');
  }

}
