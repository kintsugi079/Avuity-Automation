import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { NavController } from '@ionic/angular';
import { CalendarOptions } from '@fullcalendar/core';
import { take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { Floor } from '../../model';
import { ViewFloorBll } from './view-floor.bll';
import { CommonModule } from '@angular/common';

interface DialogData {
  floor: Floor;
}

@Component({
  standalone: false,
  selector: 'app-view-floor',
  templateUrl: './view-floor.component.html',
  styleUrls: ['./view-floor.component.scss'],
  providers: [ViewFloorBll]
})
export class ViewFloorComponent extends BasePage implements OnInit {

  isLoading: boolean;

  dataSourceDates: MatTableDataSource<any>;

  innerDisplayedColumns: string[] = [
    'date',
    'star'
  ];

  floor: Floor;

  selectedDate: any[];

  dateList: string;

  type: 'string';

  optionsMulti: CalendarOptions = {
    selectable: true
  };

  private _canViewMap: boolean;

  private _canCreateMap: boolean;

  get canViewMap(): boolean {
    return this._canViewMap;
  }

  get canCreateMap(): boolean {
    return !this.isLoading && this._canCreateMap;
  }

  get floorData(): Floor {
    return this.data.floor;
  }

  get allowed(): boolean {
    const locations = this.bll.allowedLocations || [];
    return locations.length ? locations.includes(this.floorData.LocationId) : true;
  }

  constructor(
    public bll: ViewFloorBll,
    private dialog: MatDialog,
    private nav: NavController,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private dialogRef: MatDialogRef<ViewFloorComponent>
  ) {
    super();
    this.dialogRef.disableClose = true;
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.floor$.subscribe(res => {
      if (res) {
        this.floor = res[0];
      }
    }));

    this.addSubscription(this.bll.dates$.subscribe(res => {
      this.dataSourceDates = new MatTableDataSource(res);
    }));

    if (this.floorData) {
      this.bll.loadDates(this.floorData.FloorId);
    } else {
      this.bll.loadDates(this.floor.FloorId);
    }

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access?.CAMPUS as string[];
      this._canViewMap = config?.includes('mapView');
      this._canCreateMap = config?.includes('mapCreate');
    });
  }

  loadDates(id: string): void {
    this.bll.loadDates(id);
  }

  addDate(floorId: string): void {
    if (this.selectedDate) {
      this.bll.addDate(floorId, this.dateList);
      this.clearDateList();
    }
  }

  updateDateList(): void {
    let list: any[] = [];
    this.selectedDate.forEach(date => {
      list.push(date.format('YYYY-MM-DD'))
    });
    this.dateList = list.toString();
  }

  clearDateList(): void {
    this.selectedDate = [];
    this.dateList = null;
  }

  deleteDate(date: any): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Date',
      question: `Are you sure you want to delete <strong>${date.date}<strong>?`,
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
        this.bll.deleteDate(date.id, date.FloorId);
      });
  }

  resetSensorStatusCount(floorId: string): void {
    this.bll.resetSensorStatusCount(floorId);
  }

  rebatteryFloor(floorId: string, buildingId: string): void {
    this.bll.rebatteryFloor(floorId, buildingId);
  }

  viewMap(floor: Floor): void {
    this.cancel();
    this.nav.navigateForward(`maps/${floor.MapId}`, {
      state: {
        id: floor.MapId,
        name: floor.mapName
      }
    });
  }

  addMap(): void {
    this.cancel();
    this.nav.navigateForward('maps');
  }

  cancel(): void {
    this.dialogRef.close();
  }

}
