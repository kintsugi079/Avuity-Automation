import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { MapData, Note } from '../gateways.model';

@Injectable()
export class ViewGatewayBll extends BaseBll {

  allowedLocations: string[] = [];

  errorMessage: string;

  gatewayData: any = {};

  mapData: MapData[];

  notesData: any = {};

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private gateway = new Subject<any>();
  public gateway$ = this.gateway.asObservable();

  private map = new Subject<any>();
  public map$ = this.map.asObservable();

  private notes = new Subject<Note[]>();
  public notes$ = this.notes.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  getGateway(id: string): void {
    delete this.errorMessage;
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
          this.mapData = res.map;

          this.gateway.next(this.gatewayData);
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
    const url: string = `/gateway-note?GatewayId=${id}`;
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

  deleteNote(id: string, gatewayId: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('id', id);
    const url: string = `gateway-note/delete`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.getNotes(gatewayId)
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

  resetSensor(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `vuai-gateway/reset-sensors?Id=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Sensors reset successfully.', panelClass: 'success' });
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
}
