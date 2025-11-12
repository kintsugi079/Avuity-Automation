import { SelectionModel } from '@angular/cdk/collections';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { Params } from '@angular/router';
import { IonicModule, NavController } from '@ionic/angular';
import { debounceTime, finalize, take } from 'rxjs';
import { BasePage } from '../../../commons/base.page';
import { DirectivesModule } from '../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../pipes/highlight/highlight.pipe.module';
import { ExportColumn, SortColumn, exportAs } from '../../../utils/export';
import { baseUrl, isNullOrEmpty } from '../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { DownGatewaysBll } from './down-gateways.bll';
import {
  DownGateway,
  DownGatewayVM,
  DownGatewaysResponse,
  FilterParams,
  QueryParams
} from './down-gateways.model';

@Component({
  standalone: true,
  selector: 'app-down-gateways',
  templateUrl: './down-gateways.page.html',
  styleUrls: ['./down-gateways.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatButtonModule,
    MatCheckboxModule,
    MatIconModule,
    MatMenuModule,
    MultiSelectComponent,
    MatSortModule,
    MatTableModule,
    // Material
    PagerComponent,
    NoDataFoundComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule
  ],
  providers: [DownGatewaysBll]
})
export class DownGatewaysPage extends BasePage implements OnInit {

  private filters: FilterParams = {};

  private sortColumn: string;

  private sortDirection: string;

  private exportFormat: string;

  private selections: { [key: string]: SelectionModel<string> } = {};

  private params: Params = {};

  private preventSelection: boolean;

  viewTabletSettings: boolean;

  showTable: boolean = true;

  isLoading: boolean = true;

  busy: boolean;

  headers: string[];

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  gatewayIdFilter = new FormControl();

  switchAndPortFilter = new FormControl();

  gatewayTypeFilter = new FormControl();

  dataSource: MatTableDataSource<DownGatewayVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-gatewayId',
    'header-switchAndPort',
    'header-location',
    'header-gatewayType',
    'header-gatewayMAC',
    'header-ip',
    'header-updatedTs',
    'header-sensorCount'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'gatewayId',
    'switchAndPort',
    'location',
    'gatewayType',
    'gatewayMAC',
    'ip',
    'updatedTs',
    'sensorCount'
  ];

  private readonly sortColumns: SortColumn[] = [
    { name: 'GatewayId', key: 'gatewayId' },
    { name: 'switch_and_port', key: 'switchAndPort' },
    { name: 'gatewayType', key: 'gatewayType' },
    { name: 'ipAddress', key: 'ip' },
    { name: 'updatedTs', key: 'updatedTs' },
    { name: 'sensorCount', key: 'sensorCount' }
  ];

  readonly exportColumns: ExportColumn[] = [
    { name: 'Gateway ID', key: 'GatewayId' },
    { name: 'Switch and Port', key: 'switchAndPort' },
    { name: 'Location/ Building/ Floor', key: 'location' },
    { name: 'Gateway Type', key: 'gatewayType' },
    { name: 'MAC Address', key: 'gatewayMAC' },
    { name: 'IP Address', key: 'ipAddress' },
    { name: 'Last Log', key: 'updatedTs' },
    { name: 'Sensor Count', key: 'sensorCount' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): DownGatewayVM[] {
    return this.dataSource?.data;
  }

  get hasTableData(): boolean {
    return !!this.tableData;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && !!this.headers?.length && !!this.dataSource;
  }

  get canUpdate(): boolean {
    return this.selection.hasValue();
  }

  private get allSelections(): SelectionModel<string>[] {
    return Object.values(this.selections).filter(x => x && x.hasValue());
  }

  private get selectedDownSensors(): string | undefined {
    return this.params['selectedDownSensors'];
  }

  private get selection(): SelectionModel<string> {
    return this.selections[this.pageIndex];
  }

  private set selection(model: SelectionModel<string>) {
    this.selections[this.pageIndex] = model;
  }

  get baseUrl(): string {
    return baseUrl;
  }

  constructor(
    public bll: DownGatewaysBll,
    private nav: NavController,
    private dialog: MatDialog
  ) {
    super(bll);
  }

  ngOnInit(): void {
    this.headers = this.exportColumns.map(x => x.key);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.extraHeaderColumns.splice(0, 0, 'header-select'); // use unshift
    this.displayedColumns.splice(0, 0, 'select'); // use unshift
    this.viewTabletSettings = true;
    this.setSelectionModel();
    this.addSubscription(this.bll.route.queryParams.subscribe(params => {
      this.params = params;
      this.setSelections();
      this.handleQueryParams();
    }));

    this.subscribeData();
    this.loadDownGateways();

    const debounce = debounceTime(200);

    this.addSubscription(this.gatewayIdFilter.valueChanges
      .pipe(debounce)
      .subscribe((GatewayId: string) => {
        this.onFilter({ GatewayId });
      }));

    this.addSubscription(this.switchAndPortFilter.valueChanges
      .pipe(debounce)
      .subscribe((switch_and_port: string) => {
        this.onFilter({ switch_and_port });
      }));

    this.addSubscription(this.gatewayTypeFilter.valueChanges
      .pipe(debounce)
      .subscribe((gatewayType: string) => {
        this.onFilter({ gatewayType });
      }));
  }

  private handleQueryParams(): void {
    if (this.params.floorid) {
      this.filters.FloorId = this.params.floorid;
    }

    if (this.params.gatewaytype) {
      this.filters.gatewayType = this.params.gatewaytype;
      if (this.gatewayIdFilter.value != this.params.gatewaytype) {
        this.gatewayTypeFilter.reset(this.params.gatewaytype);
      }
    }

  }
  private subscribeData(): void {
    this.addSubscription(this.bll.gateways$
      .subscribe((result: DownGatewaysResponse) => {
        if (this.isDestroyed) {
          return;
        }
        const response = result.response;
        let items: DownGateway[] = response?.items || [];

        if (result.isExport) {

          items = items.map(item => ({
            ...item,
            ipAddress: item.gatewayType == 'vuai' ? item.ip : item.gatewayIP,
            location: item.locationName + " / " + item.buildingName + " / " + item.floorName,
          }));

          this.doExport(items);
        } else {
          const data = items.map((x: DownGateway) => {
            return {
              gatewayId: x.GatewayId,
              switchAndPort: x.switchAndPort,
              gatewayType: x.gatewayType,
              gatewayIP: x.gatewayIP,
              gatewayMAC: x.gatewayMAC,
              ip: x.ip,
              ipAddress: x.gatewayType == 'vuai' ? x.ip : x.gatewayIP,
              locationName: x.locationName,
              buildingName: x.buildingName,
              floorName: x.floorName,
              location: x.locationName + " / " + x.buildingName + " / " + x.floorName,
              //status: Object.entries(x.status).map(([key, value]) => `${this.getTimestamp(key)}: ${value}`),
              sensorCount: x.sensorCount,
              updatedTs: x.updatedTs,
              selectedStatus: null//Object.entries(x.status).map(([key, value]) => `${this.getTimestamp(key)}: ${value}`)[0]
            };
          });

          this.totalCount = response?.totalCount;
          this.dataSource = new MatTableDataSource(data);
          this.setSelections();
        }
      }));
  }

  private loadDownGateways(reset?: boolean, isExport?: boolean): void {
    const params = new QueryParams(isExport);
    params.filters = this.filters;
    if (!isExport) {
      if (reset) this.pageIndex = 0;
      params.page = this.pageIndex + 1;
      params.limit = this.pageSize;
    }
    else {
      params.limit = this.totalCount;
    }

    if (this.sortColumn && this.sortDirection) {
      params.sort = this.sortColumn;
      params.order = this.sortDirection;
    }
    this.bll.loadDownGateways(params);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadDownGateways();
    this.setSelectionModel();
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
    this.loadDownGateways(true);
  }

  private setSelectionModel(): void {
    if (!this.viewTabletSettings || this.selection) {
      return;
    }
    this.selection = new SelectionModel<string>(true, []);
  }

  private setSelections(): void {
    if (!this.viewTabletSettings) {
      return;
    }
    if (this.preventSelection) {
      return;
    }
    const downSensors = this.selectedDownSensors;
    if (!downSensors?.length) {
      this.clearAllSelections();
      return;
    }
    if (!this.tableData) {
      return;
    }
    const ids = downSensors.split(',');
    const rows = this.tableData.filter(x => ids.includes(x.gatewayId)).map(x => x.gatewayId);
    if (!rows.length) {
      return;
    }
    const selection = this.selection;
    if (selection) {
      if (selection.hasValue()) {
        selection.clear();
      }
      selection.select(...rows);
    }
  }

  private clearAllSelections(): void {
    this.allSelections.forEach(x => x.clear());
  }

  toggle(row: DownGatewayVM): void {
    const selection = this.selection;
    if (!selection) {
      return;
    }
    selection.toggle(row.gatewayId);
    //this.updateRoute();
  }

  isSelected(row: DownGatewayVM): boolean {
    const selection = this.selection;
    return selection && selection.isSelected(row.gatewayId);
  }

  /** Whether the number of selected elements matches the total number of rows in the current page. */
  isAllSelected(): boolean {
    const selection = this.selection;
    if (!selection || !selection.hasValue() || !this.hasTableData) {
      return false;
    }
    return selection.selected.length == this.tableData.length;
  }

  /** Selects all rows if they are not all selected; otherwise clear selection. */
  toggleAllRows(): void {
    const selection = this.selection;
    if (!selection) {
      return;
    }
    if (this.isAllSelected()) {
      selection.clear();
      //this.updateRoute();
      return;
    }
    if (!this.hasTableData) {
      return;
    }
    const rows = this.tableData.map(x => x.gatewayId);
    selection.select(...rows);
    //this.updateRoute();
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name;
    this.loadDownGateways(true);
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.gatewayIdFilter.reset('', opts);
    this.switchAndPortFilter.reset('', opts);
    this.gatewayTypeFilter.reset('', opts);
    this.filters = {};
    this.loadDownGateways(true);
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  onExport(format: string): void {
    this.exportFormat = format;
    this.loadDownGateways(false, true);
  }

  private doExport(data: DownGateway[]): void {
    const columns = this.exportColumns.filter(x => this.headers.includes(x.key));
    exportAs(this.exportFormat, data, columns, 'DownGateways');
  }

  cancelExport(): void {
    if (!this.bll.exporting) {
      return;
    }
    this.bll.stopSubscription('areasExportSub');
    this.bll.toast.showSnackbar({ message: 'Export canceled', panelClass: 'info' });
  }

  allowed(_a: DownGatewayVM): boolean {
    const locations = this.bll.allowedLocations || [];
    return false;
  }

  updateGateway() {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }

    const data: any = {
      title: 'Confirmation',
      question: 'Please confirm that the selected gateways are set as up.',
      message: '',
      positiveButtonText: 'Ok',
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

        const url = 'gateway/update-status';
        const formData = new FormData();
        const gateways = this.selection.hasValue() ? this.selection.selected.join() : '';
        formData.append('gateways', gateways);

        this.addSubscription(this.bll.api.post(url, formData)
          .pipe(
            take(1),
            finalize(() => this.busy = false)
          )
          .subscribe({
            next: () => {
              const message: string = 'Updated successfully';
              this.bll.toast.showSnackbar({ message, panelClass: 'success' });
              this.loadDownGateways();
            },
            error: this.bll.errorFn
          })
        );
      });
  }

  viewGateway(a: DownGatewayVM, event?: any): void {
    this.stopEvent(event);
    this.nav.navigateForward(`gateway/view-gateway/${a.gatewayId}`);
  }

}
