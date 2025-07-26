import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { TemperatureAlertsBll } from './temperature-alerts.bll';
import { Area, ModalData, TemperatureAlert } from './temperature-alerts.model';
import { ViewAlertDialogComponent } from './view-alert-dialog/view-alert-dialog.component';
import { ViewAlertInstancesDialogComponent } from './view-alert-instances-dialog/view-alert-instances-dialog.component';
import { CommonModule } from '@angular/common';

@Component({
  standalone:false,
  selector: 'app-temperature-alerts',
  templateUrl: './temperature-alerts.page.html',
  styleUrls: ['./temperature-alerts.page.scss'],
  providers: [TemperatureAlertsBll]
})
export class TemperatureAlertsPage extends BasePage implements OnInit {

  isLoading: boolean;

  busy: boolean;

  canView: boolean = true;

  canCreate: boolean = false;

  canUpdate: boolean = false;

  canDelete: boolean = false;

  selectAreas: boolean;

  selectedAreasModalData: ModalData;

  tooltipSection1: number; // 0/1

  tooltipRecipents: number; // 0/1

  emailsFieldFocused: boolean;

  readonly displayedColumns: string[] = [
    'id',
    'title',
    'location',
    'building',
    'idealTemp',
    'tempChange',
    'star'
  ];

  readonly areaDisplayedColumns: string[] = [
    'floor',
    'area',
    'star'
  ];

  get selectedAreaCount(): number {
    return this.bll.selectedAreaCount;
  }

  get tempUnit(): string {
    return this.bll.tempUnit;
  }

  get count(): number {
    return this.bll.dataSource?.length;
  }

  get activeForm(): boolean {
    return this.bll.editMode ? this.canUpdate : this.canCreate;
  }

  get canSave(): boolean {
    return !this.isLoading && !this.busy && this.bll.valid
      && (this.bll.editMode ? this.canUpdate : this.canCreate);
  }

  constructor(
    public bll: TemperatureAlertsBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access.TEMPERATURE_ALERT as string[];
      if (config?.includes('tempAlertView')) {
        this.canView = true;
      }
      if (config?.includes('tempAlertCreate')) {
        this.canCreate = true;
      }
      if (config?.includes('tempAlertUpdate')) {
        this.canUpdate = true;
      }
      if (config?.includes('tempAlertDelete')) {
        this.canDelete = true;
      }
    });

    this.bll.loadSensorAssets();
    this.bll.loadAlerts();
  }

  // mouse over event
  manageTooltip(event: any, el: any): void {
    if (event === 'hoverOn') {
      if (el === 'section-1') {
        this.tooltipSection1 = 1;
      } else if (el === 'recipients') {
        this.tooltipRecipents = 1;
      }
    }
    else if (event === 'hoverOut') {
      if (el === 'section-1') {
        this.tooltipSection1 = 0;
      } else if (el === 'recipients') {
        this.tooltipRecipents = 0;
      }
    }
  }

  deleteArea(i: number): void {
    const selected = this.bll.selectedAreas;
    selected.splice(i, 1);
    this.bll.selectedAreas = [...this.bll.selectedAreas]; // destruct to update table
  }

  selectArea(event: any): void {
    if (!this.bll.floor) {
      this.stopEvent(event);
      return;
    }
    const building = this.bll.getBuildingName(this.bll.building);
    const floor = this.bll.getFloorName(this.bll.floor);
    this.selectedAreasModalData = {
      floor: this.bll.floor,
      areas: this.bll.selectedAreas,
      mapName: `${building} - ${floor}`
    };
    this.selectAreas = true;
  }

  onAreaSelection(event: any): void {
    delete this.selectedAreasModalData;
    this.selectAreas = false;
    if (event.code != 1) {
      return;
    }
    if (!event.data) {
      return;
    }
    const newSelections = event.data as Area[];
    const selections = this.bll.selectedAreas.filter(x => x.FloorId != this.bll.floor);
    this.bll.selectedAreas = selections.concat(newSelections);
  }

  openAlert(alert: TemperatureAlert): void {
    const data = { alert, bll: this.bll };
    this.dialog.open(ViewAlertDialogComponent, {
      data,
      width: '965px'
    });
  }

  showAlertInstances(alert: TemperatureAlert): void {
    const data = { alert, bll: this.bll };
    this.dialog.open(ViewAlertInstancesDialogComponent, {
      data,
      width: '965px'
    });
  }

  editAlert(alert: TemperatureAlert): void {
    this.bll.editAlert(alert);
  }

  deleteAlert(alert: TemperatureAlert, event?: any): void {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Temperature Alert',
      question: `Are you sure you want to delete alert <strong>${alert.title}<strong>?`,
      message: 'Once it is deleted it can not be restored.',
      positiveButtonText: 'Delete',
      negativeButtonText: 'Cancel'
    };
    dialogRef = this.dialog.open(DeleteConfirmationComponent, {
      id: dialogId,
      width: '520px',
      data
    });
    dialogRef.afterClosed()
      .pipe(take(1))
      .subscribe(result => {
        if (!result) {
          return;
        }
        this.bll.deleteAlert(alert, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.bll.loadAlerts();
        });
      });
  }

}
