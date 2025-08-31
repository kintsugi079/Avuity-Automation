import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { MapData, MessagesResponse, Note, QueryParams } from '../sensors.model';

@Injectable()
export class ViewSensorBll extends BaseBll {

  allowedLocations: string[] = [];

  notFound: boolean;

  mapData: MapData[];

  notesData: any = {};

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private sensorSubject = new Subject<any>();
  sensor$ = this.sensorSubject.asObservable();

  private mapSubject = new Subject<any>();
  map$ = this.mapSubject.asObservable();

  private notesSubject = new Subject<Note[]>();
  notes$ = this.notesSubject.asObservable();

  private recentMessagesSubject = new Subject<MessagesResponse>();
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
          this.mapData = data.map;
          this.sensorSubject.next(data);
          this.mapSubject.next(this.mapData);
          this.laodNotes(id);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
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

  laodNotes(id?: string): void {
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
    const url: string = `sensor-note/delete`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.laodNotes(sensorId)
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
        next: (res: any) => {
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
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({ message: 'Sensors reclaim successfully.', panelClass: 'success' });
        },
        error: this.errorFn
      }), 'dataSub');
  }

  loadSensorRecentMessages(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('sensor/recent-messages?', params);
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
          this.recentMessagesSubject.next({ response });
        },
        error: this.errorFn
      }), 'recentMessagesSub');
  }

}
