import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Building, Floor } from '../model';

@Injectable()
export class FloorsBll extends BaseBll {

  allowedLocations: string[] = [];

  // Array of columns i.e. 'floor' and AvailabilityGroupIds
  buildingsArray: Building[] = [];

  dataFloors: any = {};

  floorsArray: Floor[] = []

  errorMessage: string;

  get dataSource(): any[] {
    return this.dataFloors.items || [];
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private buildings = new Subject<any>();
  public buildings$ = this.buildings.asObservable();

  private floors = new Subject<any>();
  public floors$ = this.floors.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadBuildings(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = 'building';
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.buildingsArray = res.items.sort((a: any, b: any) => a.buildingName.localeCompare(b.buildingName));
          this.buildings.next(this.buildingsArray);
          this.loadFloors()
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

  loadFloors(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = 'floor';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.dataFloors = res;
          this.floorsArray = res.items.sort((a: any, b: any) => a.floorName.localeCompare(b.floorName));
          this.floors.next(this.floorsArray);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.loadingSubject.next(false);
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.loadingSubject.next(false);
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'loadFloorsSub');
  }

  deleteFloor(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('FloorId', id);
    const url: string = 'floor/delete';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
        this.loadFloors();
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Floor Deleted Successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
            case 405:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'deleteFloorSub');
  }

  transform(data: any[], filterProperty: string, filter: string): any[] {
    const filterValue = filter.toLowerCase();
    return filterValue
      ? data.filter(item => item[filterProperty].toLowerCase().includes(filterValue))
      : data;
  }

  sort(sortProperty: string): Floor[] {
    const sorted_data = this.floorsArray;
    return sorted_data
      ? sorted_data.sort((a, b) => a[sortProperty].localeCompare(b[sortProperty]))
      : sorted_data;
  }

}
