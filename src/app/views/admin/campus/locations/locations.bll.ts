import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Location } from '../model';

@Injectable()
export class LocationsBll extends BaseBll {

  allowedLocations: string[] = [];

  // Array of columns i.e. 'floor' and AvailabilityGroupIds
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

  private locations = new Subject<any>();
  public locations$ = this.locations.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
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
          this.locationsArray = res.items.sort((a, b) => a.locationName.localeCompare(b.locationName));
          this.data = res;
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

  deleteLocation(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('LocationId', id);
    const url: string = `location/delete`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false)
        this.loadLocations()
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Location Deleted Successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: error.error?.message || 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'deleteLocationSub');
  }

  transform(data: any[], filterProperty: string, filter: string): any[] {
    const filterValue = filter.toLowerCase();
    return filterValue
      ? data.filter(item => item[filterProperty].toLowerCase().includes(filterValue))
      : data;
  }

  sort(sortProperty: string) {
    const sorted_data = this.locationsArray
    return sorted_data
      ? sorted_data.sort((a, b) => a[sortProperty].localeCompare(b[sortProperty]))
      : sorted_data;
  }

}
