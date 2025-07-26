import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { MapData, Note, QueryParams, SensorsResponse } from '../sensors.model';

@Injectable()
export class ViewSensorBll extends BaseBll {

  allowedLocations: string[] = [];

  errorMessage: string;

  sensorData: any = {};

  mapData: MapData[];

  notesData: any = {};

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private sensor = new Subject<any>();
  public sensor$ = this.sensor.asObservable();

  private map = new Subject<any>();
  public map$ = this.map.asObservable();

  private notes = new Subject<Note[]>();
  public notes$ = this.notes.asObservable();

  private areasSubject = new Subject<SensorsResponse>();
  public areas$ = this.areasSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  getSensor(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `sensor?SensorId=${id}&singleData=1`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.sensorData = res.items;
          this.mapData = res.items[0].map;

          this.sensor.next(this.sensorData);
          this.map.next(this.mapData);

          this.getNotes(id);
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.errorMessage = error.error.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'dataSub');
  }

  getNotes(id?: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `/sensor-note?SensorId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.notesData = res.items
          this.notes.next(this.notesData);
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.errorMessage = error.error.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'dataSub');
  }

  deleteNote(id: string, sensorId: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('id', id);
    const url: string = `sensor-note/delete`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.getNotes(sensorId)
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Note Deleted Successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.errorMessage = error.error.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'dataSub');
  }

  resetBattery(id: string): void {
    delete this.errorMessage;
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
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Battery reset successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.errorMessage = error.error.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'dataSub');
  }

  reclaimSensor(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `vuai-gateway/reclaim-sensors?Id=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Sensors Reclaim Successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.errorMessage = error.error.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'dataSub');
  }

  loadSensorRecentMessages(params: QueryParams, id: string): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('sensor/recent-messages?', params);
    const isExport = false;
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
          this.areasSubject.next({ response, isExport });
        },
        error: this.errorFn
      }), isExport ? 'areasExportSub' : 'areasSub');
  }
}
