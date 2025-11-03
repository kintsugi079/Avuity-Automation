import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { copy } from '../../../../utils/copy';
import { isNullOrEmpty, isUndefined } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { WebhookDialogComponent } from './webhook-dialog/webhook-dialog.component';
import { WebhooksBll } from './webhooks.bll';
import { FilterParams, ReportFrequency, WebhookType, WebhookVM } from './webhooks.model';

@Component({
  standalone: true,
  selector: 'app-webhooks',
  templateUrl: './webhooks.page.html',
  styleUrls: ['./webhooks.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatButtonModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    // Material
    PagerComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule
  ],
  providers: [WebhooksBll]
})
export class WebhooksPage extends BasePage implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private filters: FilterParams = {};

  private _canView: boolean = false;

  private _canCreate: boolean = false;

  private _canUpdate: boolean = false;

  private _canDelete: boolean = false;

  isLoading: boolean = true;

  busy: boolean;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  locationFilter = new FormControl();

  buildingFilter = new FormControl();

  typeFilter = new FormControl('');

  reportTimeFilter = new FormControl();

  frequencyFilter = new FormControl();

  dataSource: MatTableDataSource<WebhookVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-location',
    'header-building',
    'header-type',
    'header-reportTime',
    'header-frequency',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'location',
    'building',
    'type',
    'reportTime',
    'frequency',
    'star'
  ];

  readonly typeOptions: any[] = [
    { label: 'All', value: '' },
    { label: 'Real-Time', value: WebhookType.RealTime },
    { label: 'Historical', value: WebhookType.Historical }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get data(): WebhookVM[] {
    return this.bll.webhooks;
  }

  get tableData(): WebhookVM[] {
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
    return this._canView;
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
    public bll: WebhooksBll,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadWebhooks();

    this.bll.storage.getAccessRole().then((access: any) => {
      const config = access.SYSTEM as string[];
      if (config?.includes('webhookConfigView')) {
        this._canView = true;
      }
      if (config?.includes('webhookConfigCreate')) {
        this._canCreate = true;
      }
      if (config?.includes('webhookConfigUpdate')) {
        this._canUpdate = true;
      }
      if (config?.includes('webhookConfigDelete')) {
        this._canDelete = true;
      }
    });

    const debounce = debounceTime(200);
    this.addSubscription(this.locationFilter.valueChanges
      .pipe(debounce)
      .subscribe((location: string) => {
        this.onFilter({ location });
      }));

    this.addSubscription(this.buildingFilter.valueChanges
      .pipe(debounce)
      .subscribe((building: string) => {
        this.onFilter({ building });
      }));

    this.addSubscription(this.typeFilter.valueChanges
      .pipe(debounce)
      .subscribe((type: string) => {
        this.onFilter({ type });
      }));

    this.addSubscription(this.reportTimeFilter.valueChanges
      .pipe(debounce)
      .subscribe((reportTime: string) => {
        this.onFilter({ reportTime });
      }));

    this.addSubscription(this.frequencyFilter.valueChanges
      .pipe(debounce)
      .subscribe((frequency: string) => {
        this.onFilter({ frequency });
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
    this.addSubscription(this.bll.webhooks$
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
    const data = this.data.filter((x: WebhookVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: WebhookVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.locationFilter.reset('', opts);
    this.buildingFilter.reset('', opts);
    this.typeFilter.reset(undefined, opts);
    this.reportTimeFilter.reset('', opts);
    this.frequencyFilter.reset('', opts);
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

  createWebhook(): void {
    const config = {
      type: WebhookType.Historical,
      frequency: ReportFrequency.Daily
    };
    const data = { config, bll: this.bll, flow: 'create' };
    this.openDialog(data);
  }

  editConfig(a: WebhookVM, event?: any): void {
    this.stopEvent(event);
    const config = copy(a);
    const data = { config, bll: this.bll, flow: 'edit' };
    this.openDialog(data);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(WebhookDialogComponent, {
      data,
      width: '65%',
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: WebhookVM) => {
        if (!result) {
          return;
        }
        this.bll.loadWebhooks();
      });
  }

  deleteConfig(config: WebhookVM, event?: any): void {
    this.stopEvent(event);
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Webhook Config',
      question: 'Are you sure you want to delete this Webhook Config?',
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
        this.bll.deleteWebhook(config, () => {
          this.bll.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.bll.loadWebhooks();
        });
      });
  }

  getTypeName(type: string): string {
    switch (type) {
      case WebhookType.RealTime: return 'Real-Time';
      case WebhookType.Historical: return 'Historical';
    }
  }

  onSortChange(sort: Sort): void {
    const column = sort.active;
    const direction = sort.direction;
    this.dataSource.data = this.dataSource.data.sort((a: any, b: any) => {
      if (column && direction) {
        const x: string = a[column] || '';
        const y: string = b[column] || '';
        return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
      } else {
        const x = a.id;
        const y = b.id;
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

}
