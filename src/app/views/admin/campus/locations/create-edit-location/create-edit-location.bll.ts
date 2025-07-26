import { Injectable, Injector } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { CreateEditLocationComponent } from './create-edit-location.component';

@Injectable()
export class CreateEditLocationBll extends BaseBll {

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

  private timeZones = new Subject<any>();
  public timeZones$ = this.timeZones.asObservable();

  constructor(
    injector: Injector,
    private dialogRef: MatDialogRef<CreateEditLocationComponent>
  ) {
    super(injector);
    this.dialogRef.disableClose = true;
  }

  loadTimezones(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = 'location/get-timezones';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let zones = res.items

          let valuesArray = Object.entries(zones);
          valuesArray.sort((a, b) => {
            return parseInt(a[1].toString().split(' ')[0]) - parseInt(b[1].toString().split(' ')[0])
          });

          this.timeZones.next(valuesArray);
          this.data = res;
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
      }), 'loadTimezonesSub');
  }

  createUpdateLocation(data: { locationName: string, ZoneId: string, LocationId: string, locationSpaceId: string, anonymizeBookingData: boolean, anonymizeAfterDays: string, anonymizeRetentionDays: string }): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('locationName', data.locationName);
    formData.append('ZoneId', data.ZoneId);
    formData.append('locationSpaceId', data.locationSpaceId || '');
    formData.append('anonymizeBookingData', data.anonymizeBookingData ? '1' : '0');
    if (data.anonymizeAfterDays) {
      formData.append('anonymizeAfterDays', data.anonymizeAfterDays);
    }
    if (data.anonymizeRetentionDays) {
      formData.append('anonymizeRetentionDays', data.anonymizeRetentionDays);
    } else if (data.anonymizeBookingData) {
      formData.append('anonymizeRetentionDays', '');
    }
    let url: string;
    if (data.LocationId == '') {
      url = 'location/create';
    } else {
      formData.append('LocationId', data.LocationId);
      url = 'location/update';
    }
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false)
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            if (data.LocationId == '') {
              this.toast.showSnackbar({ message: 'Location Created Successfully.', panelClass: 'success' });
              this.dialogRef.close(true)
            } else {
              this.toast.showSnackbar({ message: 'Location Updated Successfully.', panelClass: 'success' });
              this.dialogRef.close(true)
            }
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
      }), 'updateLocationSub');
  }

  closeModal(): void {
    this.dialogRef.close()
  }

}
