import { Injectable, Injector } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import moment from 'moment-timezone';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { BookingReminder, Location } from './booking-reminder-email-config.model';
import { CreateEditItemComponent } from './create-edit-item/create-edit-item.component';


@Injectable()
export class BookingReminderEmailConfigBll extends BaseBll {


  itemsArray: BookingReminder[] = [];

  locationsArray: Location[] = [];

  data: any = {};

  errorMessage: string;

  get dataSource(): any[] {
    return this.data.items || [];
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private items = new Subject<any>();
  public items$ = this.items.asObservable();


  private locations = new Subject<any>();
  public locations$ = this.locations.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  getAllItems(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `booking-reminder-email`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.itemsArray = res.items;//.sort((a, b) => a.id.localeCompare(b.id));
          this.itemsArray.forEach(item => {
            let location = this.locationsArray.find(l => l.LocationId == item.LocationId);
            item.locationName = location.locationName;
            item.notifyTime = moment.utc(item.notifyTime, 'HH:mm:ss').tz(location.ZoneName).format('hh:mm A');
          });

          this.data = res;
          this.items.next(this.itemsArray);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'dataSub');
  }


  loadlocatiosList(): void {
    this.loadingSubject.next(true);
    const url: string = 'location';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.locationsArray = res.items;
          this.locations.next(res.items.sort((a, b) => a.locationName.localeCompare(b.locationName)));
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'alertsSub');

  }

  createUpdateItem(data: BookingReminder, dialogRef: MatDialogRef<CreateEditItemComponent>): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('LocationId', data.LocationId.toString());
    let location = this.locationsArray.find(l => l.LocationId == data.LocationId.toString());
    formData.append('notifyTime', moment.tz(data.notifyTime, 'hh:mm A', location.ZoneName).utc().format('HH:mm:ss'));
    formData.append('language', data.language);
    formData.append('note', data.note);
    let url: string;
    if (data.id == '') {
      url = `booking-reminder-email/create`
    } else {
      formData.append('id', data.id);
      url = `booking-reminder-email/update`
    }
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (data.id == '') {
            this.toast.presentToast('Booking Reminder Email Created Successfully', 2000, 'success');
          } else {
            this.toast.presentToast('Booking Reminder Email Updated Successfully', 2000, 'success');
          }
          dialogRef.close(true);
        },
        error: (error: any) => {
          dialogRef.close(true);
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.presentToast(this.errorMessage, 4000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'dataSub');
  }



  deleteItem(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('id', id);
    const url: string = `booking-reminder-email/delete`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.toast.presentToast('Booking Reminder Email Deleted Successfully', 2000, 'success');
        this.loadingSubject.next(false)
        this.getAllItems()
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'dataSub');
  }


  transform(data: any[], filterProperty: string, filter: string): any[] {
    const filterValue = filter.toLowerCase();
    return filterValue
      ? data.filter(item => item[filterProperty].toLowerCase().includes(filterValue))
      : data;
  }

  sort(sortProperty: string) {
    const sorted_data = this.itemsArray
    return sorted_data
      ? sorted_data.sort((a, b) => a[sortProperty].localeCompare(b[sortProperty]))
      : sorted_data;
  }

}
