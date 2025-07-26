import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseAlertBll } from '../base.alert';
import { Alert, AlertInstance } from './alerts.model';

@Injectable()
export class AlertsBll extends BaseAlertBll {

  alerts: Alert[]; // all data

  alertInstances: AlertInstance[];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private alertsSubject = new Subject<boolean>();
  public alerts$ = this.alertsSubject.asObservable();

  private loadingInstancesSubject = new Subject<boolean>();
  public isLoadingInstances$ = this.loadingInstancesSubject.asObservable();

  private alertInstancesSubject = new Subject<boolean>();
  public alertInstances$ = this.alertInstancesSubject.asObservable();

  private assetsSubject = new BehaviorSubject<any>([]);
  public assets$ = this.assetsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadAlerts(): void {
    this.loadingSubject.next(true);
    const url: string = 'alert';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          this.alerts = items.map(x => {
            return {
              alertId: x.alertId,
              alertName: x.alertName,
              startDate: x.startDate,
              endDate: x.endDate,
              startTime: x.startTime,
              endTime: x.endTime,
              startDateVM: this.moment(x.startDate).format('MM-DD-YYYY'),
              endDateVM: this.moment(x.endDate).format('MM-DD-YYYY'),
              alertTypeId: x.alertTypeId
            }
          });
          this.alertsSubject.next(true);
        },
        error: this.errorFn
      }), 'alertsSub');
  }

  deleteAlert(alert: Alert, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'alert/delete';
    const formData = new FormData();
    formData.append('AlertId', String(alert.alertId));
    this.addSubscription(this.api.post(url, formData)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        })
      )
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
      }), 'alertDeleteSub');
  }

  loadAlertInstances(id: number): void {
    this.loadingInstancesSubject.next(true);
    const url: string = `alert/get-instances?AlertId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingInstancesSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.alertInstances = (res?.items || []).map((x: any) => {
            return {
              instanceId: x.instanceId,
              alertId: x.alertId,
              alertName: x.alertName,
              areaId: x.areaId,
              areaName: x.areaName,
              alertCreated: x.alertCreated ? this.utcToLocal(x.alertCreated).format('MM-DD-YYYY hh:mm A') : '',
              alertCancelled: x.alertCancelled ? this.utcToLocal(x.alertCancelled).format('MM-DD-YYYY hh:mm A') : '',
              complete: x.complete,
              inCount: x.inCount || '(not set)',
              cleanliness: x.cleanliness,
              survey: x.survey
            }
          });
          this.alertInstancesSubject.next(true);
        },
        error: this.errorFn
      }), 'alertInstancesSub');
  }

  loadAssets(): void {
    const url: string = 'alert/campus-assets';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          const assets = { locations: [], buildings: [], floors: [] };
          assets.locations = items.map((x: any) => {
            return {
              locationId: x.LocationId,
              locationName: x.locationName
            };
          });
          assets.buildings = items.map((x: any) => {
            return {
              locationId: x.LocationId,
              buildingId: x.BuildingId,
              buildingName: x.buildingName
            };
          });
          assets.floors = items.map((x: any) => {
            return {
              locationId: x.LocationId,
              buildingId: x.BuildingId,
              floorId: x.FloorId,
              floorName: x.floorName
            };
          });

          // Filter assets to get unique obj
          assets.locations = assets.locations.filter((thing: any, index: number) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.locations.findIndex((x: any) => {
                return JSON.stringify(x) === _thing;
              })
            );
          });

          assets.buildings = assets.buildings.filter((thing: any, index: number) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.buildings.findIndex((x: any) => {
                return JSON.stringify(x) === _thing;
              })
            );
          });

          assets.floors = assets.floors.filter((thing: any, index: number) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.floors.findIndex((x: any) => {
                return JSON.stringify(x) === _thing;
              })
            );
          });

          assets.locations = assets.locations.sort(
            (a: any, b: any) => (a.locationName || '').localeCompare(b.locationName)
          );
          assets.buildings = assets.buildings.sort(
            (a: any, b: any) => (a.buildingName || '').localeCompare(b.buildingName)
          );

          this.assetsSubject.next(assets);
        },
        error: this.errorFn
      }), 'assetsSub');
  }

}
