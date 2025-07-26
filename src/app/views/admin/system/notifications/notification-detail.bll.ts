import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Notification, NotificationVM } from './notifications.model';

@Injectable()
export class NotificationDetailBll extends BaseBll {

  notification: NotificationVM;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private notificationSubject = new Subject<boolean>();
  public notification$ = this.notificationSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadNotificationDetail(id: string): void {
    this.loadingSubject.next(true);
    this.addSubscription(
      this.api.get(`notification?NotificationId=${id}`)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items = (res?.items || []).map((x: Notification) => {
              return {
                id: x.NotificationId,
                name: x.notificationName,
                description: x.description,
                interval: x.interval,
                numberOfUsers: `${(x.emails || []).length}`,
                emails: x.emails
              };
            });
            this.notification = items[0];
            this.notificationSubject.next(true)
          },
          error: this.errorFn
        }), 'notificationDetailSub');
  }

}
