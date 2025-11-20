import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { MapData, Note, QueryParams } from '../sensors.model';

@Injectable()
export class ViewSensorBll extends BaseBll {

  allowedLocations: string[] = [];

  notFound: boolean;

  mapData: MapData[];

  notesData: any = {};

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private busySubject = new Subject<boolean>();
  busy$ = this.busySubject.asObservable();

  private sensorSubject = new Subject<any>();
  sensor$ = this.sensorSubject.asObservable();

  private notesSubject = new Subject<Note[]>();
  notes$ = this.notesSubject.asObservable();

  private activityLogsSubject = new Subject<any>();
  activityLogs$ = this.activityLogsSubject.asObservable();

  private recentMessagesSubject = new Subject<any>();
  recentMessages$ = this.recentMessagesSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadSensor(id: string): void {
    delete this.notFound;
    this.loadingSubject.next(true);
    const url: string = `sensor/view?SensorId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items = res?.items || [];
          const data = items[0];
          if (!data?.SensorId) {
            this.notFound = true;
            return;
          }
          this.sensorSubject.next(data);
          this.loadNotes(id);
        },
        error: (error: any) => {
          switch (error.status) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            case HttpStatusCode.NotFound:
              this.notFound = true;
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'sensorSub');
  }

  loadNotes(id?: string): void {
    this.loadingSubject.next(true);
    const url: string = `/sensor-note?SensorId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.notesData = res.items;
          this.notesSubject.next(this.notesData);
        },
        error: this.errorFn
      }), 'dataSub');
  }

  deleteNote(id: string, sensorId: string): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('id', id);
    const url: string = 'sensor-note/delete';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadNotes(sensorId)
      }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({ message: 'Note deleted successfully.', panelClass: 'success' });
        },
        error: this.errorFn
      }), 'dataSub');
  }

  resetBattery(id: string): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('SensorId', id);
    const url: string = 'sensor/battery-reset';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (_res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({ message: 'Battery reset successfully.', panelClass: 'success' });
        },
        error: this.errorFn
      }), 'dataSub');
  }

  reclaimSensor(id: string): void {
    this.loadingSubject.next(true);
    const url: string = `vuai-gateway/reclaim-sensors?Id=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (_res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({ message: 'Sensors reclaim successfully.', panelClass: 'success' });
        },
        error: this.errorFn
      }), 'dataSub');
  }

  loadActivityLogs(params: QueryParams): void {
    this.busySubject.next(true);
    const url: string = this.appendFilters('sensor/activity-log?', params);
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        this.busySubject.next(false);
      }))
      .subscribe({
        next: (response: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items = response.items || [];
          if (items?.length) {
            items.push(...items);
            response.totalCount = response.totalCount * 2;
          }
          this.activityLogsSubject.next(response);
        },
        error: this.errorFn
      }), 'activityLogsSub');
  }

  loadRecentMessages(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url: string = this.appendFilters('sensor/recent-messages?', params);
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
      }))
      .subscribe({
        next: (response: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.recentMessagesSubject.next(response);
        },
        error: this.errorFn
      }), 'recentMessagesSub');
  }

}
