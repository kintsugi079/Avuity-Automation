import { Injectable, Injector } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { isUndefined } from '../../../../../utils/utils';
import { Building } from '../../model';
import { CreateEditFloorComponent } from './create-edit-floor.component';

@Injectable()
export class CreateEditFloorBll extends BaseBll {

  data: any = {};

  buildingsArray: Building[] = [];

  errorMessage: string;

  get dataSource(): any[] {
    return this.data.items || [];
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private buildings = new Subject<any>();
  public buildings$ = this.buildings.asObservable();

  constructor(
    injector: Injector,
    private dialogRef: MatDialogRef<CreateEditFloorComponent>
  ) {
    super(injector);
    this.dialogRef.disableClose = true;
  }

  loadBuildings(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = 'building';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.buildingsArray = res.items.sort((a, b) => a.buildingName.localeCompare(b.buildingName));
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

  createUpdateFloor(data: any): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const capacity = !isUndefined(data.capacity) ? data.capacity : '';
    const formData = new FormData();
    formData.append('BuildingId', data.BuildingId);
    formData.append('floorName', data.floorName);
    formData.append('floorLevel', data.floorLevel);
    formData.append('capacity', capacity);
    formData.append('floorSpaceId', data.floorSpaceId || '');
    formData.append('booking', data.booking ? '1' : '0');
    formData.append('nightlyIssueCountReset', data.nightlyIssueCountReset ? '1' : '0');
    formData.append('autoCancelOverride', data.autoCancelOverride ? '1' : '0');

    let url: string;
    if (data.FloorId == '') {
      url = 'floor/create';
    } else {
      formData.append('FloorId', data.FloorId);
      url = 'floor/update';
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
            if (data.FloorId == '') {
              this.toast.showSnackbar({ message: 'Floor Created Successfully.', panelClass: 'success' });
              this.dialogRef.close(true);
            } else {
              this.toast.showSnackbar({ message: 'Floor Updated Successfully.', panelClass: 'success' });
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
      }), 'saveSub');
  }

  closeModal(): void {
    this.dialogRef.close()
  }

}
