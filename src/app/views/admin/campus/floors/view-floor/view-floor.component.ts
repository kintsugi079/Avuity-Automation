import { Component, Input, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { ModalController, NavController, PopoverController } from '@ionic/angular';
import { take } from 'rxjs';
import { BasePage } from '../../../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { MultiDatePickerPage } from '../../../../../views/modals/multi-date-picker/multi-date-picker.page';
import { Floor } from '../../model';
import { ViewFloorBll } from './view-floor.bll';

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

  selectedDate: Date[] = [];

  dateList: string;

  private _canViewMap: boolean;

  private _canCreateMap: boolean;

  get canViewMap(): boolean {
    return this._canViewMap;
  }

  get canCreateMap(): boolean {
    return !this.isLoading && this._canCreateMap;
  }

  @Input() floor: Floor;

  get floorData(): Floor {
    return this.floor;
  }

  get allowed(): boolean {
    const locations = this.bll.allowedLocations || [];
    return locations.length ? locations.includes(this.floorData.LocationId) : true;
  }

  constructor(
    public bll: ViewFloorBll,
    private dialog: MatDialog,
    private modalController: ModalController,
    private nav: NavController,
    private popoverController: PopoverController
  ) {
    super();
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
    if (this.selectedDate && this.selectedDate.length > 0) {
      // Convert Date objects to formatted strings
      const formattedDates = this.selectedDate.map(date => this.formatDate(date));
      this.bll.addDate(floorId, formattedDates.join(','));
      this.clearDateList();
    }
  }

  updateDateList(): void {
    if (this.selectedDate && this.selectedDate.length > 0) {
      let list: string[] = [];
      this.selectedDate.forEach(date => {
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

  async openMultiDatePicker(): Promise<void> {
    const popover = await this.popoverController.create({
      component: MultiDatePickerPage,
      componentProps: {
        selectedDates: this.selectedDate,
        maxSelections: 50, // Allow up to 50 dates
        minDate: new Date(), // Can't select past dates
        disabledDates: [] // No specific disabled dates
      },
      cssClass: 'multi-date-picker-popover',
      backdropDismiss: false,
      showBackdrop: true
    });

    await popover.present();

    const { data } = await popover.onDidDismiss();
    if (data) {
      this.selectedDate = data;
      this.updateDateList();
    }
  }



  clearDateList(): void {
    this.selectedDate = [];
    this.dateList = null;
  }

  getSelectedDatesDisplay(): string {
    if (!this.selectedDate || this.selectedDate.length === 0) {
      return 'Select Date(s)...';
    }

    if (this.selectedDate.length === 1) {
      return this.moment(this.selectedDate[0]).format('MMM DD, YYYY');
    }

    if (this.selectedDate.length <= 3) {
      return this.selectedDate.map(date => this.moment(date).format('MMM DD')).join(', ');
    }

    return `${this.selectedDate.length} date(s) selected`;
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
    this.modalController.dismiss({ data: true });
    this.nav.navigateForward(`maps/${floor.MapId}`, {
      state: {
        id: floor.MapId,
        name: floor.mapName
      }
    });
  }

  addMap(): void {
    this.modalController.dismiss({ data: true });
    this.nav.navigateForward('maps');
  }

  cancel(): void {
    this.modalController.dismiss();
  }

}
