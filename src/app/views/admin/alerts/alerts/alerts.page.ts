import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { copy } from '../../../../utils/copy';
import { isNullOrEmpty, isUndefined } from '../../../../utils/utils';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { AlertsBll } from './alerts.bll';
import { Alert, FilterParams } from './alerts.model';
import { ViewAlertInstancesComponent } from './view-alert-instances/view-alert-instances.component';
import { ViewAlertComponent } from './view-alert/view-alert.component';
import { DeleteConfirmationComponent } from 'src/app/views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { AlertDialogComponent } from './alert-dialog/alert-dialog.component';


@Component({
  standalone: false,
  selector: 'app-alerts',
  templateUrl: './alerts.page.html',
  styleUrls: ['./alerts.page.scss'],
  providers: [AlertsBll]
})
export class AlertsPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private filters: FilterParams = {};

  private _canView: boolean = true;

  private _canCreate: boolean = false;

  private _canUpdate: boolean = false;

  private _canDelete: boolean = false;

  isLoading: boolean = true;

  busy: boolean;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  nameFilter = new FormControl();

  startDateFilter = new FormControl();

  endDateFilter = new FormControl();

  startTimeFilter = new FormControl();

  endTimeFilter = new FormControl();

  dataSource: MatTableDataSource<Alert>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-alertName',
    'header-startDate',
    'header-endDate',
    'header-startTime',
    'header-endTime',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'alertName',
    'startDate',
    'endDate',
    'startTime',
    'endTime',
    'star'
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get data(): Alert[] {
    return this.bll.alerts;
  }

  get tableData(): Alert[] {
    return this.dataSource?.data;
  }

  get totalCount(): number | undefined {
    return this.tableData?.length;
  }

  get hasTableData(): boolean {
    return !isUndefined(this.totalCount);
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get canView(): boolean {
    return !this.isLoading && this._canView;
  }

  get canCreate(): boolean {
    return !this.isLoading && this._canCreate;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this._canUpdate;
  }

  get canDelete(): boolean {
    return !this.isLoading && this._canDelete;
  }

  constructor(
    public bll: AlertsBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadAlerts();
    this.bll.loadAssets();

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access.ALERT as string[];
      if (config?.includes('alertView')) {
        this._canView = true;
      }
      if (config?.includes('alertCreate')) {
        this._canCreate = true;
      }
      if (config?.includes('alertUpdate')) {
        this._canUpdate = true;
      }
      if (config?.includes('alertDelete')) {
        this._canDelete = true;
      }
    });

    const debounce = debounceTime(200);
    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((alertName: string) => {
        this.onFilter({ alertName });
      }));

    this.addSubscription(this.startDateFilter.valueChanges
      .pipe(debounce)
      .subscribe((startDate: string) => {
        this.onFilter({ startDate });
      }));

    this.addSubscription(this.endDateFilter.valueChanges
      .pipe(debounce)
      .subscribe((endDate: string) => {
        this.onFilter({ endDate });
      }));

    this.addSubscription(this.startTimeFilter.valueChanges
      .pipe(debounce)
      .subscribe((startTime: string) => {
        this.onFilter({ startTime });
      }));

    this.addSubscription(this.endTimeFilter.valueChanges
      .pipe(debounce)
      .subscribe((endTime: string) => {
        this.onFilter({ endTime });
      }));
  }

  private onFilter(param: FilterParams): void {
    const entries = Object.entries(param);
    for (const [key, value] of entries) {
      const val = (value || '').trim();
      if (isNullOrEmpty(val)) {
        delete this.filters[key];
      } else {
        this.filters[key] = val;
      }
    }
    this.updateTable();
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.alerts$
      .subscribe((res: boolean) => {
        if (this.isDestroyed || !res) {
          return;
        }
        this.updateTable();
      }));
  }

  private updateTable(reset?: boolean): void {
    if (reset || !this.hasFilter) {
      this.onUpdateTable(this.data);
      return;
    }
    const filters = Object.entries(this.filters);
    const data = this.data.filter((x: Alert) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: Alert[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.nameFilter.reset('', opts);
    this.startDateFilter.reset('', opts);
    this.endDateFilter.reset('', opts);
    this.startTimeFilter.reset('', opts);
    this.endTimeFilter.reset('', opts);
    this.filters = {};
    this.updateTable(true);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.updateTable();
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  viewAlert(alert: Alert, event?: any): void {
    this.stopEvent(event);
    const data = { alert, bll: this.bll, canUpdate: this.canUpdate };
    this.dialog.open(ViewAlertComponent, {
      data,
      width: '65%',
      height: '96%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  createAlert(): void {
    const alert = {};
    const data = { alert, bll: this.bll, flow: 'create' };
    this.openDialog(data);
  }

  editAlert(a: Alert, event?: any): void {
    this.stopEvent(event);
    const alert = copy(a);
    const data = { alert, bll: this.bll, flow: 'edit' };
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
      .subscribe((result: Alert) => {
        if (!result) {
          return;
        }
        this.bll.loadAlerts();
      });
  }

  deleteAlert(alert: Alert, event?: any): void {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Alert',
      question: `Are you sure you want to delete alert <strong>${alert.alertName}<strong>?`,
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

  showAlertInstances(alert: Alert): void {
    const data = { alert, bll: this.bll };
    this.dialog.open(ViewAlertInstancesComponent, {
      data,
      width: '98%',
      maxWidth: '99%',
      maxHeight: '99%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column && direction) {
        const x: string = a[column] || '';
        const y: string = b[column] || '';
        if (column == 'alertName') {
          return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
        }
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else {
        const x = a.id;
        const y = b.id;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}
