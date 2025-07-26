import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { Building } from '../../model';

@Injectable()
export class ViewBuildingBll extends BaseBll {

  allowedLocations: string[] = [];

  errorMessage: string;

  buildingsData: any = {};

  floorsData: any = {};

  floorsList = [];

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private buildings = new Subject<Building>();
  public buildings$ = this.buildings.asObservable();

  private floors = new Subject<Building[]>();
  public floors$ = this.floors.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadBuilding(id?: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `building?BuildingId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.buildingsData = res;
          this.buildings.next(this.buildingsData.items);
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
      }), 'loadBuildingSub');
  }

  loadFloors(buildingId: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = 'floor';
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.floorsData = res;
          this.floorsList = [];
          this.floorsData.items.forEach(floor => {
            if (floor.BuildingId == buildingId) {
              this.floorsList.push(floor)
            }
          });

          this.floorsList = this.floorsList.sort((a, b) => a.floorName.localeCompare(b.floorName));

          this.floors.next(this.floorsList);
          this.loadBuilding(buildingId)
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
      }), 'laodFloorsSub');
  }

  deleteFloor(floorId: string, buildingId: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('FloorId', floorId);
    const url: string = 'floor/delete';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadFloors(buildingId)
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

}
