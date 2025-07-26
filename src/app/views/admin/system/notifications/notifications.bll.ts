import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Notification, NotificationVM } from './notifications.model';

@Injectable()
export class NotificationsBll extends BaseBll {

  notifications: NotificationVM[]; // all data

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private notificationsSubject = new Subject<boolean>();
  public notifications$ = this.notificationsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadNotifications(): void {
    this.loadingSubject.next(true);
    const url: string = 'notification';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.notifications = data.map((x: Notification) => {
            return {
              id: x.NotificationId,
              name: x.notificationName,
              description: x.description,
              interval: x.interval,
              numberOfUsers: x.numberOfUsers
            };
          });
          this.notificationsSubject.next(true);
        },
        error: this.errorFn
      }), 'notificationsSub');
  }

}
