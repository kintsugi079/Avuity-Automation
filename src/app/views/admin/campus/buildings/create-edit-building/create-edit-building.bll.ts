import { Injectable, Injector } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { Location } from '../../model';
import { CreateEditBuildingComponent } from './create-edit-building.component';

@Injectable()
export class CreateEditBuildingBll extends BaseBll {

  data: any = {};

  locationsArray: Location[] = [];

  errorMessage: string;

  get dataSource(): any[] {
    return this.data.items || [];
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private locations = new Subject<any>();
  public locations$ = this.locations.asObservable();

  private isAllowedBooking = new Subject<any>();
  public isAllowedBooking$ = this.isAllowedBooking.asObservable();

  constructor(
    injector: Injector,
    private dialogRef: MatDialogRef<CreateEditBuildingComponent>
  ) {
    super(injector);
    this.dialogRef.disableClose = true;
  }

  loadLocations(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = 'location';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.locationsArray = res.items.sort((a: any, b: any) => a.locationName.localeCompare(b.locationName));
          this.locations.next(this.locationsArray);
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
      }), 'loadLocationsSub');
  }

  createUpdateBuilding(data: any): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('buildingName', data.buildingName);
    formData.append('LocationId', data.LocationId);
    formData.append('address', data.address);
    if (data.latlng != null && data.latlng != '') {
      formData.append('latlng', data.latlng);
    }
    if (data.sqFtRate != null && data.sqFtRate != '') {
      formData.append('sqFtRate', data.sqFtRate);
    }
    if (data.distance_ratio != null && data.distance_ratio != '') {
      formData.append('distance_ratio', data.distance_ratio);
    }
    if (data.is_allowed_booking == 1) {
      formData.append('bookingDays', data.bookingDays);
      formData.append('bookingTime', data.bookingTime);
      formData.append('bookingStartTime', data.bookingStartTime);
      formData.append('bookingEndTime', data.bookingEndTime);
      formData.append('checkInTimeLimit', data.checkInTimeLimit);
    }
    if (data.floor_separation != null && data.floor_separation == 0) {
      formData.append('floor_separation', data.floor_separation);
    }

    formData.append('isActive', data.isActive ? '1' : '0');
    formData.append('report_data', data.report_data);
    formData.append('is_allowed_booking', data.is_allowed_booking);
    formData.append('mapHighlighting', data.mapHighlighting);
    formData.append('buildingSpaceId', data.buildingSpaceId || '');
    formData.append('headcount', data.headcount || 0);

    let url: string;
    if (data.BuildingId == '') {
      url = 'building/create';
    } else {
      formData.append('BuildingId', data.BuildingId);
      url = 'building/update';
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
          if (res.statusCode == 200) {
            if (data.BuildingId == '') {
              this.toast.showSnackbar({ message: 'Building Created Successfully.', panelClass: 'success' });
              this.dialogRef.close(true);
            } else {
              this.toast.showSnackbar({ message: 'Building Updated Successfully.', panelClass: 'success' });
              this.dialogRef.close(true);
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
      }), 'updateBuildingSub');
  }

  checkAllowedBookings(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    this.isAllowedBooking.next(null);
    const url: string = 'building/check-allowed-booking';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.isAllowedBooking.next(res.is_allowed_booking);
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
      }), 'checkAllowedBookingSub');
  }

  closeModal(): void {
    this.dialogRef.close()
  }

}
