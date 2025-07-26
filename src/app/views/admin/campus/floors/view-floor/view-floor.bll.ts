import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';

@Injectable()
export class ViewFloorBll extends BaseBll {

  allowedLocations: string[] = [];

  errorMessage: string;

  floorData: any = {};

  dateList: any = [];

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private floor = new Subject<any>();
  public floor$ = this.floor.asObservable();

  private dates = new Subject<any[]>();
  public dates$ = this.dates.asObservable();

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
          this.floorData = res.items
          this.floor.next(this.floorData);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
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
        this.loadFloor(id)
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.dateList = res.items
          this.dateList.sort((a, b) => { return this.moment(a.date, 'YYYY-MM-DD').diff(this.moment(b.date, 'YYYY-MM-DD')); });
          this.dates.next(this.dateList);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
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
        this.loadDates(floorId)
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Date Added Successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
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
        this.loadDates(floorId)
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Date Deleted Successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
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
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'VuAi Sensors autoscan & interference values updated for this floor.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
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
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Rebattery Floor Successfull.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'rebatterySub');
  }

}
