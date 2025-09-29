import { Injectable, Injector } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { CreateEditNeighborhoodComponent } from './create-edit-neighborhood.component';

@Injectable()
export class CreateEditNeighborhoodBll extends BaseBll {

  data: any = {};

  buildingsArray: any;

  errorMessage: string;

  areasData: any = {};

  areasList = [];

  neighborhoodData: any = {};

  get dataSource(): any[] {
    return this.areasData.items || [];
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private buildings = new Subject<any>();
  public buildings$ = this.buildings.asObservable();

  private areas = new Subject<any[]>();
  public areas$ = this.areas.asObservable();

  private neighborhood = new Subject<any>();
  public neighborhood$ = this.neighborhood.asObservable();

  constructor(
    injector: Injector,
    private dialogRef: MatDialogRef<CreateEditNeighborhoodComponent>
  ) {
    super(injector);
    this.dialogRef.disableClose = true;
  }

  loadBuildings(buildingId?: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = 'building';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => {

        if (buildingId) {
          this.loadAreas(buildingId)
        }
        else {
          this.loadingSubject.next(false)
        }
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.buildingsArray = res.items;
          this.buildingsArray.sort((a: any, b: any) => a.buildingName.localeCompare(b.buildingName));
          this.buildings.next(this.buildingsArray);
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

  loadAreas(floorId: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `area/get-areas-by-building?BuildingId=${floorId}&has-neighborhood=2`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false)
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.areasData = res;

          this.areasList = this.areasData.items.sort((a, b) => a.AreaName.localeCompare(b.AreaName));

          this.areas.next(this.areasList);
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
      }), 'loadAreasSub');
  }

  loadNeighborhood(id?: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `neighborhood?NeighborhoodId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.neighborhoodData = res.items
          this.neighborhood.next(this.neighborhoodData);
        },
        error: (error: any) => {
          this.loadingSubject.next(false)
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
      }), 'loadNeighborhoodSub');
  }

  createUpdateNeighborhood(data: any): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    if (data.NeighborhoodId) {
      formData.append('NeighborhoodId', data.NeighborhoodId);
    }
    formData.append('BuildingId', data.BuildingId);
    formData.append('neighborhoodName', data.neighborhoodName);
    formData.append('maxAllowableOccupancy', data.maxAllowableOccupancy);
    formData.append('headcount', data.headcount || 0);
    formData.append('directoryListing', data.directoryListing ? data.directoryListing : '');
    formData.append('headcount', data.headcount || 0);
    let url: string;
    if (data.NeighborhoodId == '') {
      url = 'neighborhood/create';
    } else {
      formData.append('NeighborhoodId', data.NeighborhoodId);
      url = 'neighborhood/update';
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
            if (data.NeighborhoodId == '') {
              this.toast.showSnackbar({ message: 'Neighborhood Created Successfully.', panelClass: 'success' });
              this.dialogRef.close(true);
            } else {
              this.toast.showSnackbar({ message: 'Neighborhood Updated Successfully.', panelClass: 'success' });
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
      }), 'updateNeighborhoodSub');
  }

  updateAreas(neigborhoodId: string, areaIds?: string[]): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('neighborhoodId', neigborhoodId);

    formData.append('AreaIds', areaIds.join(','));

    let url: string = 'neighborhood/update-area';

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
            this.toast.showSnackbar({ message: 'Areas Updated Successfully.', panelClass: 'success' });
            this.dialogRef.close(true)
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
      }), 'updateAreasSub');
  }

  uploadNeighborhood(csvPath: any): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('file', csvPath);

    const url: string = 'neighborhood/neighborhood-upload';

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
            this.toast.showSnackbar({ message: 'Neighborhood Uploaded Successfully.', panelClass: 'success' });
            this.dialogRef.close(true)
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
      }), 'uploadNeighborhoodSub');
  }

  transform(data: any[], filterProperty: string, filter: string): any[] {
    const filterValue = filter.toLowerCase();
    return filterValue
      ? data.filter(item => item[filterProperty].toLowerCase().includes(filterValue))
      : data;
  }

  closeModal(): void {
    this.dialogRef.close();
  }

}
