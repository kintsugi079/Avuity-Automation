import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { NavController } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { toBoolean } from '../../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { Building, Floor } from '../../model';
import { ViewBuildingBll } from './view-building.bll';

interface DialogData {
  building: Building;
}

@Component({
  standalone: false,
  selector: 'app-view-building',
  templateUrl: './view-building.component.html',
  styleUrls: ['./view-building.component.scss'],
  providers: [ViewBuildingBll]
})
export class ViewBuildingComponent extends BasePage implements OnInit {

  isLoading: boolean;

  dataSourceFloors: MatTableDataSource<any>;

  innerDisplayedColumns = [
    'floorId',
    'floorName',
    'star'
  ];

  building: Building;

  floorsList: any;

  private _canViewFloor: boolean;

  private _canCreateFloor: boolean;

  private _canUpdateFloor: boolean;

  private _canDeleteFloor: boolean;

  get canViewFloor(): boolean {
    return this._canViewFloor;
  }

  get canCreateFloor(): boolean {
    return !this.isLoading && this._canCreateFloor;
  }

  get canUpdateFloor(): boolean {
    return !this.isLoading && this._canUpdateFloor;
  }

  get canDeleteFloor(): boolean {
    return !this.isLoading && this._canDeleteFloor;
  }

  get buildingData(): Building {
    return this.data.building;
  }

  get isActive(): boolean {
    return toBoolean(this.building?.isActive);
  }

  get floors(): Floor[] {
    return this.data.building.floors;
  }

  get allowed(): boolean {
    const locations = this.bll.allowedLocations || [];
    return locations.length ? locations.includes(this.buildingData.LocationId) : true;
  }

  constructor(
    public bll: ViewBuildingBll,
    private dialog: MatDialog,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private dialogRef: MatDialogRef<ViewBuildingComponent>,
    private nav: NavController
  ) {
    super(bll)
    this.dialogRef.disableClose = true;
    this.building = this.buildingData;
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.buildings$.subscribe(res => {
      if (res) {
        this.building = res[0]
      } else {
        this.building = this.buildingData
      }
    }));
    this.addSubscription(this.bll.floors$.subscribe(res => {
      this.floorsList = res;
      this.dataSourceFloors = new MatTableDataSource(res);
    }));

    this.getFloors(this.buildingData.BuildingId);

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canViewFloor = config?.includes('floorView');
      this._canCreateFloor = config?.includes('floorCreate');
      this._canUpdateFloor = config?.includes('floorUpdate');
      this._canDeleteFloor = config?.includes('floorDelete');
    });
  }

  getBuilding(id: string) {
    this.bll.loadBuilding(id)
  }

  getFloors(id: string) {
    this.bll.loadFloors(id)
  }

  createFloor(buildingId: string) {
    this.dialogRef.close()
    this.nav.navigateRoot('floors', { state: { buildingId: buildingId, modal: 'create' } })
  }

  viewFloor(floor: Floor) {
    this.dialogRef.close()
    this.nav.navigateRoot('floors', { state: { floor: floor, modal: 'view' } })
  }

  editFloor(floor: Floor) {
    this.dialogRef.close()
    this.nav.navigateRoot('floors', { state: { floor: floor, modal: 'edit' } })
  }

  deleteFloor(floor: Floor): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Floor',
      question: `Are you sure you want to delete floor <strong>${floor.floorName}<strong>?`,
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
        this.bll.deleteFloor(floor.FloorId, this.buildingData.BuildingId)
      });
  }

  onSortChange(sort: Sort): void {
    this.dataSourceFloors.data = this.dataSourceFloors.data.sort((a: any, b: any) => {
      const direction = sort.direction;
      if (sort.active == 'floorId' && direction) {
        const x = a.FloorId;
        const y = b.FloorId;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.floorName;
        const y = b.floorName;
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      }
    });
  }

  viewLocation(locationId: string) {
    this.nav.navigateRoot('locations', { state: { id: locationId } })
    this.dialogRef.close()
  }

  onCancel(): void {
    this.dialogRef.close();
  }


}
