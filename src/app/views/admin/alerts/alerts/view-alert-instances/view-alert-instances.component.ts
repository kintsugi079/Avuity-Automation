import { Component, Inject, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { debounceTime } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ExportColumn, exportAs } from '../../../../../utils/export';
import { isNullOrEmpty, isUndefined } from '../../../../../utils/utils';
import { AlertsBll } from '../alerts.bll';
import { Alert, AlertInstance, InstanceFilterParams } from '../alerts.model';
import { ViewSurveyComponent } from '../view-survey/view-survey.component';

interface DialogData {
  alert: Alert;
  bll: AlertsBll;
}

@Component({
  standalone: false,
  selector: 'app-view-alert-instances',
  templateUrl: './view-alert-instances.component.html',
  styleUrls: ['./view-alert-instances.component.scss']
})
export class ViewAlertInstancesComponent extends Base implements OnInit {

  isLoading: boolean = true;

  nameFilter = new FormControl();

  areaFilter = new FormControl();

  totalFilter = new FormControl();

  createdFilter = new FormControl();

  completedFilter = new FormControl();

  cleanlinessFilter = new FormControl();

  get extraHeaderColumns(): string[] { 
    
    const headerColumns = [
      'header-index',
      'header-alertName',
      'header-areaName',
      'header-inCount',
      'header-alertCreated',
      'header-alertCanceled',
      'header-star'
    ];

     // Only show cleanliness column if not an unoccupied alert (type 3)
     if (this.alert.alertTypeId != 3) {
      headerColumns.splice(6, 0,  'header-cleanliness');
    }
    
    return headerColumns;
  }

  get displayedColumns(): string[] {
    const baseColumns = [
      'index',
      'alertName',
      'areaName',
      'inCount',
      'alertCreated',
      'alertCancelled',
      'star'
    ];
    
    // Only show cleanliness column if not an unoccupied alert (type 3)
    if (this.alert.alertTypeId != 3) {
      baseColumns.splice(6, 0, 'cleanliness');
    }
    
    return baseColumns;
  }

  readonly exportColumns: ExportColumn[] = [
    { name: 'Alert Name', key: 'alertName' },
    { name: 'Area Name', key: 'areaName' },
    { name: 'Total Count', key: 'inCount' },
    { name: 'Alert Created', key: 'alertCreated' },
    { name: 'Alert Completed', key: 'alertCancelled' }
  ];

  headersControl: FormControl;

  dataSource: MatTableDataSource<AlertInstance>;

  private filters: InstanceFilterParams = {};

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get bll(): AlertsBll {
    return this.data.bll;
  }

  get rawData(): AlertInstance[] {
    return this.bll.alertInstances;
  }

  get tableData(): AlertInstance[] {
    return this.dataSource?.data;
  }

  get totalCount(): number | undefined {
    return this.tableData?.length;
  }

  get hasTableData(): boolean {
    return !isUndefined(this.totalCount);
  }

  get listBll(): AlertsBll {
    return this.data.bll;
  }

  get alert(): Alert {
    return this.data.alert;
  }

  get headers(): string[] {
    return this.headersControl.value;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && this.headers?.length && this.totalCount > 0;
  }

  constructor(
    private dialogRef: MatDialogRef<ViewAlertInstancesComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private dialog: MatDialog
  ) {
    super();
  }

  ngOnInit(): void {
    if (this.alert.alertTypeId != 3) {
      this.exportColumns.push({ name: 'Cleanliness (Out of 5)', key: 'cleanliness' });
    }
    const headers = this.exportColumns.map(x => x.key);
    this.headersControl = new FormControl(headers);
    this.subscribeData();
    this.addSubscription(this.bll.isLoadingInstances$.subscribe(x => this.isLoading = x));
    this.bll.loadAlertInstances(this.alert.alertId);

    const debounce = debounceTime(200);
    this.addSubscription(this.nameFilter.valueChanges
      .pipe(debounce)
      .subscribe((alertName: string) => {
        this.onFilter({ alertName });
      }));

    this.addSubscription(this.areaFilter.valueChanges
      .pipe(debounce)
      .subscribe((areaName: string) => {
        this.onFilter({ areaName });
      }));

    this.addSubscription(this.totalFilter.valueChanges
      .pipe(debounce)
      .subscribe((inCount: string) => {
        this.onFilter({ inCount });
      }));

    this.addSubscription(this.createdFilter.valueChanges
      .pipe(debounce)
      .subscribe((alertCreated: string) => {
        this.onFilter({ alertCreated });
      }));

    this.addSubscription(this.completedFilter.valueChanges
      .pipe(debounce)
      .subscribe((alertCancelled: string) => {
        this.onFilter({ alertCancelled });
      }));

    this.addSubscription(this.cleanlinessFilter.valueChanges
      .pipe(debounce)
      .subscribe((cleanliness: string) => {
        this.onFilter({ cleanliness });
      }));
  }

  private onFilter(param: InstanceFilterParams): void {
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
    this.addSubscription(this.bll.alertInstances$
      .subscribe((res: boolean) => {
        if (this.isDestroyed || !res) {
          return;
        }
        const width = '98%';
        const height = this.rawData.length > 5 ? '99%' : undefined;
        this.dialogRef.updateSize(width, height);
        this.updateTable();
      }));
  }

  private updateTable(reset?: boolean): void {
    if (reset || !this.hasFilter) {
      this.onUpdateTable(this.rawData);
      return;
    }
    const filters = Object.entries(this.filters);
    const data = this.rawData.filter((x: AlertInstance) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: AlertInstance[]): void {
    this.dataSource = new MatTableDataSource(data);
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.nameFilter.reset('', opts);
    this.areaFilter.reset('', opts);
    this.totalFilter.reset('', opts);
    this.createdFilter.reset('', opts);
    this.completedFilter.reset('', opts);
    this.cleanlinessFilter.reset('', opts);
    this.filters = {};
    this.updateTable(true);
  }

  canView(a: AlertInstance): boolean {
    return !this.isLoading && a.complete == 1 && !!a.survey;
  }

  viewSurvey(a: AlertInstance, event: any): void {
    this.stopEvent(event);
    const data = { instance: a };
    this.dialog.open(ViewSurveyComponent, {
      data,
      width: '55%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: false,
      panelClass: 'resize-dialog'
    });
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column == 'cleanliness') {
        const x: number = a[column];
        const y: number = b[column];
        return direction == 'desc' ? y - x : x - y;
      } else if (column == 'alertCreated' || column == 'alertCancelled') {
        const x: string = a[column] || '';
        const y: string = b[column] || '';
        if (direction == 'desc') {
          return x > y ? -1 : 1;
        } else {
          return x > y ? 1 : -1;
        }
      } else if (column && direction) {
        const x: string = a[column] || '';
        const y: string = b[column] || '';
        return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
      } else {
        const x: number = a.instanceId;
        const y: number = b.instanceId;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

  onExport(format: string): void {
    const columns = this.exportColumns.filter(x => this.headers.includes(x.key));
    exportAs(format, this.tableData, columns, 'Alert-Instances');
  }

}
