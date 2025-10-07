import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';

@Injectable()
export class ViewFloorBll extends BaseBll {

  allowedLocations: string[] = [];

  errorMessage: string;

  floorData: any = {};

  dates: any = [];

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private floorSubject = new Subject<any>();
  public floor$ = this.floorSubject.asObservable();

  private datesSubject = new Subject<any[]>();
  public dates$ = this.datesSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadFloor(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `floor?FloorId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.floorData = res?.items || [];
          this.floorSubject.next(this.floorData);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.' });
              break;
          }
        }
      }), 'loadFloorSub');
  }

  loadDates(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `floor/block-booking-dates?FloorId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => {
        this.loadFloor(id);
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const dates = res?.items || [];
          dates.sort((a: any, b: any) => this.moment(a.date, 'YYYY-MM-DD').diff(this.moment(b.date, 'YYYY-MM-DD')));
          this.dates = dates;
          this.datesSubject.next(dates);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.' });
              break;
          }
        }
      }), 'bookingDatesSub');
  }

  addDate(floorId: string, dates: any): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('FloorId', floorId);
    formData.append('date', dates);
    const url: string = 'floor/add-block-booking-dates';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadDates(floorId);
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            this.toast.showSnackbar({ message: 'Date added successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.' });
              break;
          }
        }
      }), 'addDatesSub');
  }

  deleteDate(dateId: string, floorId: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('id', dateId);
    const url: string = 'floor/delete-block-booking-dates';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadDates(floorId);
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            this.toast.showSnackbar({ message: 'Date deleted successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.' });
              break;
          }
        }
      }), 'deleteDatesSub');
  }

  resetSensorStatusCount(floorId: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `sensor/reset-sensor-status-count?FloorId=${floorId}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            this.toast.showSnackbar({ message: 'VuAi Sensors autoscan & interference values updated for this floor.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.' });
              break;
          }
        }
      }), 'resetSensorSub');
  }

  rebatteryFloor(floorId: string, buildingId: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `battery-type/battery-replace?BuildingId=${buildingId}&FloorId=${floorId}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            this.toast.showSnackbar({ message: 'Rebattery floor successfull.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.' });
              break;
          }
        }
      }), 'rebatterySub');
  }

}
