import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Webhook, WebhookVM } from './webhooks.model';

@Injectable()
export class WebhooksBll extends BaseBll {

  webhooks: WebhookVM[]; // all data

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private webhooksSubject = new Subject<boolean>();
  public webhooks$ = this.webhooksSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadWebhooks(): void {
    this.loadingSubject.next(true);
    const url: string = 'webhook';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.webhooks = data.map((x: Webhook) => {
            return {
              id: x.WebhookConfigId,
              location: x.locationName,
              locationId: x.LocationId,
              building: x.buildingName,
              buildingId: x.BuildingId,
              floors: x.floors,
              endpoint: x.endpoint,
              type: x.Type,
              reportTime: x.reportTime,
              frequency: x.frequency,
              dayOfWeek: x.dayOfWeek,
              groupBy: x.groupBy
            };
          });
          this.webhooksSubject.next(true);
        },
        error: this.errorFn
      }), 'webhooksSub');
  }

  deleteWebhook(config: WebhookVM, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'webhook/delete';
    const formData = new FormData();
    formData.append('WebhookConfigId', config.id);
    this.addSubscription(this.api.post(url, formData)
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
          if (onDelete) {
            onDelete();
          }
        },
        error: this.errorFn
      }), 'webhookDeleteSub');
  }

}
