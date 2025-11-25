import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { Note, QueryParams } from '../gateways.model';

@Injectable()
export class ViewGatewayBll extends BaseBll {

  allowedLocations: string[] = [];

  gatewayData: any = {};

  notesData: any = {};

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private busySubject = new Subject<boolean>();
  busy$ = this.busySubject.asObservable();

  private gatewaySubject = new Subject<any>();
  public gateway$ = this.gatewaySubject.asObservable();

  private notesSubject = new Subject<Note[]>();
  public notes$ = this.notesSubject.asObservable();

  private activityLogsSubject = new Subject<any>();
  activityLogs$ = this.activityLogsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadGateway(id: string): void {
    this.loadingSubject.next(true);
    const url: string = `gateway?GatewayId=${id}&singleData=1`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.gatewayData = res.items;
          this.gatewaySubject.next(res);
          this.loadNotes(id);
        },
        error: this.errorFn
      }), 'loadGatewaySub');
  }

  loadNotes(id?: string): void {
    this.loadingSubject.next(true);
    const url: string = `/gateway-note?GatewayId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.notesData = res.items
          this.notesSubject.next(this.notesData);
        },
        error: this.errorFn
      }), 'loadNotesSub');
  }

  deleteNote(id: string, gatewayId: string): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('id', id);
    const url: string = `gateway-note/delete`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadNotes(gatewayId)
      }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({ message: 'Note Deleted Successfully.', panelClass: 'success' });
        },
        error: this.errorFn
      }), 'deleteNoteSub');
  }

  resetSensor(id: string): void {
    this.loadingSubject.next(true);
    const url: string = `vuai-gateway/reset-sensors?Id=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({ message: 'Sensors reset successfully.', panelClass: 'success' });
        },
        error: this.errorFn
      }), 'resetSensorSub');
  }

  reclaimSensor(id: string): void {
    this.loadingSubject.next(true);
    const url: string = `vuai-gateway/reclaim-sensors?Id=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({ message: 'Sensors Reclaim Successfully.', panelClass: 'success' });
        },
        error: this.errorFn
      }), 'reclaimSensorSub');
  }

  loadActivityLogs(params: QueryParams): void {
    this.busySubject.next(true);
    const url: string = this.appendFilters('gateway/activity-log?', params);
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
          this.activityLogsSubject.next(response);
        },
        error: this.errorFn
      }), 'activityLogsSub');
  }

}
