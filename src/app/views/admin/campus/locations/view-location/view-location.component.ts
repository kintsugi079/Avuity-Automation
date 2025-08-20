import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { NavController } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { Building, Location } from '../../model';
import { ViewLocationBll } from './view-location.bll';

interface DialogData {
  location: Location;
}

@Component({
  standalone: false,
  selector: 'app-view-location',
  templateUrl: './view-location.component.html',
  styleUrls: ['./view-location.component.scss'],
  providers: [ViewLocationBll]
})
export class ViewLocationComponent extends BasePage implements OnInit {

  isLoading: boolean;

  location: Location;

  dataSourceBuildings: MatTableDataSource<any>;

  innerDisplayedColumns: string[] = [
    'building',
    'star'
  ];

  get locationData(): Location {
    return this.data.location;
  }

  get allowed(): boolean {
    const locations = this.bll.allowedLocations || [];
    return locations.length ? locations.includes(this.locationData.LocationId) : true;
  }

  private _canViewBuilding: boolean;

  private _canCreateBuilding: boolean;

  private _canUpdateBuilding: boolean;

  private _canDeleteBuilding: boolean;

  get canViewBuilding(): boolean {
    return this._canViewBuilding;
  }

  get canCreateBuilding(): boolean {
    return !this.isLoading && this._canCreateBuilding;
  }

  get canUpdateBuilding(): boolean {
    return !this.isLoading && this._canUpdateBuilding;
  }

  get canDeleteBuilding(): boolean {
    return !this.isLoading && this._canDeleteBuilding;
  }

  constructor(
    public bll: ViewLocationBll,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private dialogRef: MatDialogRef<ViewLocationComponent>,
    private nav: NavController
  ) {
    super();
    this.dialogRef.disableClose = true;
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.location$.subscribe(res => {
      if (res) {
        this.location = res[0]
      }
    }));
    if (this.locationData.LocationId) {
      this.getBuildings(this.locationData.LocationId);
    } else {
      this.getBuildings(this.location.LocationId);
    }

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canViewBuilding = config?.includes('buildingView');
      this._canCreateBuilding = config?.includes('buildingCreate');
      this._canUpdateBuilding = config?.includes('buildingUpdate');
      this._canDeleteBuilding = config?.includes('buildingDelete');
    });
  }

  getBuildings(id: string) {
    this.addSubscription(this.bll.buildings$.subscribe(res => {
      this.dataSourceBuildings = new MatTableDataSource(res);
    }));
    this.bll.loadBuildings(id)
  }

  createBuilding(locationId: string) {
    this.dialogRef.close()
    this.nav.navigateRoot('buildings', { state: { locationId: locationId, modal: 'create' } })
  }

  viewBuilding(building: Building) {
    this.dialogRef.close()
    this.nav.navigateRoot('buildings', { state: { building: building, modal: 'view' } })
  }

  editBuilding(building: Building) {
    this.dialogRef.close()
    this.nav.navigateRoot('buildings', { state: { building: building, modal: 'edit' } })
  }

  deleteBuilding(building: Building): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Building',
      question: `Are you sure you want to delete building <strong>${building.buildingName}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data: data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        if (this.locationData.LocationId) {
          this.bll.deleteBuilding(building.BuildingId, this.locationData.LocationId)
        }
      });
  }

  onSortChange(sort: Sort): void {
    this.dataSourceBuildings.data = this.dataSourceBuildings.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      const x = a.buildingName;
      const y = b.buildingName;
      if (direction == 'desc') {
        return x > y ? -1 : 1;
      } else {
        return x > y ? 1 : -1;
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close()
  }

}
