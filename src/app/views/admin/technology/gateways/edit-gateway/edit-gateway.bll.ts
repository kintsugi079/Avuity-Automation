import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';

interface Channel {
  key: string;
  value: string;
}

interface Power {
  key: string;
}

@Injectable()
export class EditGatewayBll extends BaseBll {

  allowedLocations: string[] = [];

  gatewayData: any = {};

  channels: Channel[] = [];

  powers: Power[] = [];

  sensors: any[] = [];

  private sensorsSubject = new Subject<any[]>();
  public sensors$ = this.sensorsSubject.asObservable();

  private channelsSubject = new Subject<Channel[]>();
  public channels$ = this.channelsSubject.asObservable();

  private powersSubject = new Subject<Power[]>();
  public powers$ = this.powersSubject.asObservable();

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private gatewaySubject = new Subject<any>();
  public gateway$ = this.gatewaySubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  getGateway(id: string): void {
    this.loadingSubject.next(true);
    const url: string = `gateway?GatewayId=${id}&singleData=1`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.gatewayData = res.items
          this.gatewaySubject.next(this.gatewayData);

          const sensors = res.gatewaySensors || {};
          this.sensors = sensors;
          this.sensorsSubject.next(this.sensors);
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.showSnackbar({ message: error.error.message, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'gatewaySub');
  }

  getChannels(): void {
    this.loadingSubject.next(true);
    const url: string = 'vuai-gateway/channels';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const channels = res.items
          this.channels = Object.entries(channels).map(([key, value]) => ({ key, value: String(value) }));
          this.channelsSubject.next(this.channels);
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.showSnackbar({ message: error.error.message, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'channelsSub');
  }

  getPowers(): void {
    this.loadingSubject.next(true);
    const url: string = 'vuai-gateway/powers';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const powers = res.items
          this.powers = Object.entries(powers).map(([key, value]) => ({ key, value: String(value) }));
          this.powersSubject.next(this.powers);
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.showSnackbar({ message: error.error.message, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'powersSub');
  }

}
