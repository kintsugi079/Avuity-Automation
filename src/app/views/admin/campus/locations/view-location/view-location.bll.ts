import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { Building } from '../../model';

@Injectable()
export class ViewLocationBll extends BaseBll {

  allowedLocations: string[] = [];

  errorMessage: string;

  locationData: any = {};

  buildingsData: any = {};

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private location = new Subject<any>();
  public location$ = this.location.asObservable();

  private buildings = new Subject<Building[]>();
  public buildings$ = this.buildings.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadLocation(id?: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `location?LocationId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.locationData = res.items.map(loc => {
            let buildingsList: any[] = []
            this.buildingsData.items.forEach(b => {
              if (b.LocationId == loc.LocationId) {
                buildingsList.push(b)
              }
            });
            return {
              LocationId: loc.LocationId,
              locationName: loc.locationName,
              ZoneId: loc.ZoneId,
              ZoneName: loc.ZoneName,
              buildings: buildingsList ? buildingsList : [],
              locationSpaceId: loc.locationSpaceId,
              anonymizeBookingData: loc.anonymizeBookingData == '1',
              anonymizeAfterDays: loc.anonymizeAfterDays,
              anonymizeRetentionDays: loc.anonymizeRetentionDays
            }
          })
          this.location.next(this.locationData);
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
      }), 'loadLocationSub');
  }

  loadBuildings(id?: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `building?LocationId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.buildingsData = res;
          let buildingsList = res.items.sort((a, b) => a.buildingName.localeCompare(b.buildingName));
          this.buildings.next(buildingsList);
          this.loadLocation(id)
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
      }), 'loadBuildingsSub');
  }

  deleteLocation(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('LocationId', id);
    const url: string = 'location/delete';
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
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'deleteLocationSub');
  }

  deleteBuilding(id: string, locationId: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('BuildingId', id);
    const url: string = `building/delete`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadBuildings(locationId)
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Building Deleted Successfully.', panelClass: 'success' });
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
      }), 'deleteBuildingSub');
  }

}
