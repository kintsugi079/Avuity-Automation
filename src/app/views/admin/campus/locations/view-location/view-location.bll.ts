import { HttpStatusCode } from '@angular/common/http';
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

  private locationSubject = new Subject<any>();
  public location$ = this.locationSubject.asObservable();

  private buildingsSubject = new Subject<Building[]>();
  public buildings$ = this.buildingsSubject.asObservable();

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
          this.locationData = res.items.map((loc: any) => {
            let buildingsList: any[] = []
            this.buildingsData.items.forEach((b: any) => {
              if (b.LocationId == loc.LocationId) {
                buildingsList.push(b);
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
          this.locationSubject.next(this.locationData);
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
      }), 'loadLocationSub');
  }

  loadBuildings(id: string): void {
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
          const buildingsList = res.items.sort((a: any, b: any) => a.buildingName.localeCompare(b.buildingName));
          this.buildingsSubject.next(buildingsList);
          this.loadLocation(id);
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
          if (res.statusCode == HttpStatusCode.Ok) {
            this.toast.showSnackbar({ message: 'Location Deleted Successfully.', panelClass: 'success' });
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
          if (res.statusCode == HttpStatusCode.Ok) {
            this.toast.showSnackbar({ message: 'Building Deleted Successfully.', panelClass: 'success' });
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
      }), 'deleteBuildingSub');
  }

}
