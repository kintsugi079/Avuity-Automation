import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { take } from 'rxjs';
import { BaseMoment } from '../../../../../commons/base.moment';
import { Property } from '../../../../../commons/property';
import { copy } from '../../../../../utils/copy';
import { evaluate } from '../../../../../utils/utils';
import { AlertDetailBll } from '../alert-detail.bll';
import { AlertDialogComponent } from '../alert-dialog/alert-dialog.component';
import { AlertsBll } from '../alerts.bll';
import { AlertDetail } from '../alerts.model';

interface DialogData {
  alert: AlertDetail;
  bll: AlertsBll;
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-alert',
  templateUrl: './view-alert.component.html',
  styleUrls: ['./view-alert.component.scss'],
  providers: [AlertDetailBll]
})
export class ViewAlertComponent extends BaseMoment implements OnInit {

  isLoading: boolean = true;

  detail: Property[];

  readonly displayedColumns: string[] = [
    'label1',
    'value1'
  ];

  get listBll(): AlertsBll {
    return this.data.bll;
  }

  get alert(): AlertDetail {
    return this.data.alert;
  }

  get title(): string {
    return `Alert - ${this.alert.alertName}`;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewAlertComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private bll: AlertDetailBll,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    this.bll.setAlert(this.alert);
    this.addSubscription(this.listBll.assets$.subscribe((res: any[]) => {
      this.bll.setAssets(res);
    }));
    this.createDetail(this.alert);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadAlertDetail();
    this.addSubscription(this.bll.alert$.subscribe(alert => {
      this.data.alert = alert;
      this.updateDetail();
    }));
    this.addSubscription(this.bll.updateField$.subscribe((key: string) => {
      this.updateFieldByKey(key);
    }));
  }

  private updateFieldByKey(key: string): void {
    if (!this.detail) {
      return;
    }
    const field = this.detail.find(x => x.key == key);
    this.updateField(field, key);
  }

  private updateDetail(): void {
    if (!this.detail) {
      return;
    }
    this.detail.forEach(x => this.updateField(x, x.key));
  }

  private updateField(x: Property, key: string): void {
    const a = this.alert;
    const value = a[key];
    if (key == 'dateRange') {
      x.value = `${a.startDateVM} to ${a.endDateVM}`;
    }
    else if (key == 'timeRange') {
      x.value = `${a.startTime} to ${a.endTime}`;
    }
    else if (key == 'weekDays') {
      x.value = this.getWeekdays(value);
    }
    else if (key == 'alertTypeId') {
      x.value = this.getAlertType(value);
    }
    else if (key == 'alertCondition') {
      x.value = this.bll.getAlertCondition(a);
    }
    else if (Array.isArray(value)) {
      x.value = this.getNames(value);
    }
    else {
      x.value = evaluate(value);
    }
  }

  private createDetail(a: AlertDetail): void {
    const name = new Property('alertName', 'Alert Name', a.alertName);
    const dateRange = new Property('dateRange', 'Start / End Date', `${a.startDateVM} to ${a.endDateVM}`);
    const timeRange = new Property('timeRange', 'Start / End Time', `${a.startTime} to ${a.endTime}`);
    const weekdays = new Property('weekDays', 'Weekdays');
    const location = new Property('locationName', 'Location');
    const buildings = new Property('buildings', 'Buildings');
    const floors = new Property('floors', 'Floors');
    const areaCategory = new Property('areaCategoryName', 'Area Category');
    const areaTypes = new Property('areaTypes', 'Area Types');
    const areas = new Property('areas', 'Areas');
    const alertType = new Property('alertTypeId', 'Alert Type');
    const alertCondition = new Property('alertCondition', 'Alert Condition');
    const emails = new Property('emails', 'Emails');

    this.detail = [alertType, alertCondition, name, dateRange, timeRange, weekdays,
      location, buildings, floors, areaCategory, areaTypes, areas, emails
    ];
  }

  private getWeekdays(days: string[]): string {
    if (!days?.length) {
      return '(not set)';
    }
    return this.bll.getWeekdayList()
      .filter(x => days.includes(x.value))
      .map(x => x.label).join(', ');
  }

  private getNames(array: any[]): string {
    if (!array?.length) {
      return '(not set)';
    }
    return array.map(x => x.name).join(', ');
  }

  private getAlertType(id: number): string {
    return this.bll.alertTypes.find(x => x.value == id)?.name || '(not set)';
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.alert);
  }

  onEdit(): void {
    this.editAlert(this.alert);
  }

  private editAlert(a: AlertDetail): void {
    const alert = copy(a);
    const data = { alert, bll: this.listBll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(AlertDialogComponent, {
      data,
      width: '75%',
      height: '98%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: any) => {
        if (!result) {
          return;
        }
        this.bll.loadAlertDetail();
        this.listBll.loadAlerts();
      });
  }

}
