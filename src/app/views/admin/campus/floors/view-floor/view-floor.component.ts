import { Component, Inject, OnInit } from '@angular/core';
import { DateAdapter, MAT_DATE_FORMATS } from '@angular/material/core';
import { MatCalendar, MatCalendarCellClassFunction, MatDatepickerIntl } from '@angular/material/datepicker';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { NavController } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { LocalizedDateAdapter } from '../../../../../services/i18n/localized-date-adapter';
import { CustomMatDatepickerIntl, DATE_FORMATS } from '../../../../../services/i18n/mat-datepicker-intl.service';
import { DeleteConfirmationComponent } from '../../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { Floor } from '../../model';
import { ViewFloorBll } from './view-floor.bll';

interface DialogData {
  floor: Floor;
}

@Component({
  standalone: false,
  selector: 'app-view-floor',
  templateUrl: './view-floor.component.html',
  styleUrls: ['./view-floor.component.scss'],
  providers: [
    {
      provide: DateAdapter,
      useClass: LocalizedDateAdapter
    },
    {
      provide: MAT_DATE_FORMATS,
      useValue: DATE_FORMATS
    },
    {
      provide: MatDatepickerIntl,
      useClass: CustomMatDatepickerIntl
    },
    ViewFloorBll
  ]
})
export class ViewFloorComponent extends BasePage implements OnInit {

  isLoading: boolean;

  dataSourceDates: MatTableDataSource<any>;

  innerDisplayedColumns: string[] = [
    'date',
    'star'
  ];

  selectedDates: Date[] = [];

  private readonly maxSelections: number = 50;

  private readonly minDate: Date = new Date();

  private maxDate: Date;

  private disabledDates: Date[] = [];

  dateList: string; // display dates

  floor: Floor;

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
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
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
    } else if (this.floor) {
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
    if (this.selectedDates?.length > 0) {
      // Convert Date objects to formatted strings
      const formattedDates = this.selectedDates.map(date => this.formatDate(date));
      this.bll.addDate(floorId, formattedDates.join(','));
      this.clearDateList();
    }
  }

  updateDateList(): void {
    if (this.selectedDates?.length > 0) {
      const list: string[] = [];
      this.selectedDates.forEach(date => {
        list.push(this.formatDate(date));
      });
      this.dateList = list.join(', ');
    } else {
      this.dateList = '';
    }
  }

  private formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  dateClass: MatCalendarCellClassFunction<Date> = (cellDate, view) => {
    if (view == 'month') {
      const dateString = this.moment(cellDate).format('YYYY-MM-DD');
      const isSelected = this.selectedDates.some(date =>
        this.moment(date).format('YYYY-MM-DD') == dateString
      );
      if (isSelected) {
        return 'selected-date';
      }
    }
    return '';
  }

  filterDates = (date: Date | null): boolean => {
    if (!date) return false;

    // Check if date is in disabled dates
    const dateString = this.moment(date).format('YYYY-MM-DD');
    const isDisabled = this.disabledDates.some(disabledDate =>
      this.moment(disabledDate).format('YYYY-MM-DD') == dateString
    );

    if (isDisabled) {
      return false;
    }

    // Check min date
    if (this.minDate) {
      this.minDate.setHours(0, 0, 0, 0);
    }

    if (this.minDate && date < this.minDate) {
      return false;
    }

    // Check max date
    if (this.maxDate && date > this.maxDate) {
      return false;
    }

    return true;
  }

  onDateClick(date: Date, calendar: MatCalendar<Date>): void {
    if (!date) {
      return;
    }

    const dateStr = this.moment(date).format('YYYY-MM-DD');
    const existingIndex = this.selectedDates.findIndex(d =>
      this.moment(d).format('YYYY-MM-DD') === dateStr
    );

    if (existingIndex > -1) {
      // Remove date if already selected
      this.selectedDates.splice(existingIndex, 1);
    } else {
      // Add date if not at max limit
      if (this.selectedDates.length < this.maxSelections) {
        this.selectedDates.push(date);
      }
    }

    if (calendar) {
      calendar.updateTodaysDate();
    }

    this.updateDateList();
  }

  clearDateList(): void {
    this.selectedDates = [];
    this.dateList = null;
  }

  getSelectedDatesDisplay(): string {
    const length = this.selectedDates?.length;
    if (!length) {
      return 'Select Dates...';
    }

    if (length == 1) {
      return this.moment(this.selectedDates[0]).format('MMM DD, YYYY');
    }

    if (length <= 3) {
      return this.selectedDates.map(date => this.moment(date).format('MMM DD')).join(', ');
    }

    return `${length} date(s) selected`;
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
