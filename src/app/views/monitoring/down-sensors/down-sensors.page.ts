import { ClipboardModule } from '@angular/cdk/clipboard';
import { SelectionModel } from '@angular/cdk/collections';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { PageEvent } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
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
import { DownSensorBll } from './down-sensor.bll';
import { DownSensorsBll } from './down-sensors.bll';
import {
  DownSensor,
  DownSensorVM,
  DownSensorsResponse,
  FilterParams,
  QueryParams
} from './down-sensors.model';

@Component({
  standalone: true,
  selector: 'app-down-sensors',
  templateUrl: './down-sensors.page.html',
  styleUrls: ['./down-sensors.page.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    ClipboardModule,
    DragDropModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatCheckboxModule,
    MatDialogModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    // Material
    PagerComponent,
    MultiSelectComponent,
    NoDataFoundComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule
  ],
  providers: [DownSensorsBll, DownSensorBll]
})
export class DownSensorPage extends BasePage implements OnInit {

  private filters: FilterParams = {};

  private sortColumn: string;

  private sortDirection: string;

  private exportFormat: string;

  private selections: { [key: string]: SelectionModel<string> } = {};

  private params: Params = {};

  private preventSelection: boolean;

  private regexCsv: RegExp = /[0-9]+(,[0-9]+)+|^[1-9]\d*$/;

  viewTabletSettings: boolean;

  showTable: boolean;

  isLoading: boolean = true;

  busy: boolean;

  headers: string[];

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  sensorIdFilter = new FormControl();

  networkNameFilter = new FormControl();

  sensorTypeFilter = new FormControl();

  dataSource: MatTableDataSource<DownSensorVM>;

  readonly extraHeaderColumns: string[] = [
    'header-index',
    'header-sensorId',
    'header-sensorName',
    'header-ip',
    'header-networkName',
    'header-firmware',
    'header-batteryLvl',
    'header-sensorType',
    'header-status',
    'header-sensorNote',
    'header-lastLogTs',
    'header-updatedTs'
  ];

  readonly displayedColumns: string[] = [
    'index',
    'sensorId',
    'sensorName',
    'ip',
    'networkName',
    'firmware',
    'batteryLvl',
    'sensorType',
    'status',
    'sensorNote',
    'lastLogTs',
    'updatedTs'
  ];

  private readonly sortColumns: SortColumn[] = [
    { name: 'SensorId', key: 'sensorId' },
    { name: 'SensorName', key: 'sensorName' },
    { name: 'ip', key: 'ip' },
    { name: 'networkName', key: 'networkName' },
    { name: 'firmware', key: 'firmware' },
    { name: 'batteryLvl', key: 'batteryLvl' },
    { name: 'sensorTypeName', key: 'sensorType' },
    { name: 'status', key: 'status' },
    { name: 'sensorNote', key: 'sensorNote' },
    { name: 'lastLogTs', key: 'lastLogTs' },
    { name: 'updatedTs', key: 'updatedTs' }
  ];

  readonly exportColumns: ExportColumn[] = [
    { name: 'Sensor ID', key: 'SensorId' },
    { name: 'Sensor Name', key: 'SensorName' },
    { name: 'IP Address', key: 'ip' },
    { name: 'Network Name', key: 'networkName' },
    { name: 'Firmware Version', key: 'firmware' },
    { name: 'Battery Life', key: 'batteryLvl' },
    { name: 'Sensor Type', key: 'sensorTypeName' },
    { name: 'Status', key: 'allStatus' },
    { name: 'Most Recent Note', key: 'sensorNote' },
    { name: 'Last Log', key: 'lastLogTs' },
    { name: 'Timestamp', key: 'updatedTs' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): DownSensorVM[] {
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

  get enableTabletSettings(): boolean {
    if (this.isOperationRunning) {
      return false;
    }
    const param = this.selectedDownSensors;
    return param && this.regexCsv.test(param);
  }

  private get allSelections(): SelectionModel<string>[] {
    return Object.values(this.selections).filter(x => x && x.hasValue());
  }

  private get allSelectionIds(): string[] {
    return this.allSelections
      .reduce((acc, x) => acc.concat(x.selected), [])
      .sort((a: any, b: any) => a - b);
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

  get canUpdate(): boolean {
    return this.selection.hasValue();
  }

  constructor(
    private dialog: MatDialog,
    private nav: NavController,
    public bll: DownSensorsBll,
    private downSensorBll: DownSensorBll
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
    }));

    this.bll.storage.getAccessRole().then((access: any) => {
      const vubook = access.VUBOOK as string[];
      if (vubook?.includes('tabletSettings')) {

      }
      this.showTable = true;
    });

    this.addSubscription(this.bll.sensorTypes$.subscribe(() => {
      this.handleQueryParams();
      this.subscribeData();
      this.loadDownSensors();
    }));

    this.addSubscription(this.downSensorBll.areas$.subscribe(() => {
      this.loadDownSensors();
    }));

    this.bll.loadSensorTypes();

    const debounce = debounceTime(200);

    this.addSubscription(this.sensorIdFilter.valueChanges
      .pipe(debounce)
      .subscribe((SensorId: string) => {
        this.onFilter({ SensorId });
      }));

    this.addSubscription(this.networkNameFilter.valueChanges
      .pipe(debounce)
      .subscribe((networkName: string) => {
        this.onFilter({ networkName });
      }));

    this.addSubscription(this.sensorTypeFilter.valueChanges
      .pipe(debounce)
      .subscribe((SensorTypeId: string) => {
        this.onFilter({ SensorTypeId });
      }));
  }

  protected onDestroy(): void {
    this.clearAllSelections();
    super.onDestroy();
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadDownSensors();
    this.setSelectionModel();
  }

  private handleQueryParams() {
    if (this.params.floorid) {
      this.filters.FloorId = this.params.floorid;
    }

    if (this.params.sensortype) {
      let selectedSensor = this.bll.sensorTypes.find(s => s.sensorTypeName == this.params.sensortype);
      if (selectedSensor) {
        if (this.sensorTypeFilter.value != selectedSensor.SensorTypeId) {
          this.sensorTypeFilter.reset(selectedSensor.SensorTypeId);
        }
        this.filters.SensorTypeId = selectedSensor.SensorTypeId;
      }
    }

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
    this.loadDownSensors(true);
  }

  private loadDownSensors(reset?: boolean, isExport?: boolean): void {
    const params = new QueryParams(isExport);
    params.filters = this.filters;
    if (!isExport) {
      if (reset) this.pageIndex = 0;
      params.page = this.pageIndex + 1; // page is 1-based
      params.limit = this.pageSize;
    }
    else {
      params.limit = this.totalCount;
    }

    if (this.sortColumn && this.sortDirection) {
      params.sort = this.sortColumn;
      params.order = this.sortDirection;
    }

    this.bll.loadDownSensors(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.areas$
      .subscribe((result: DownSensorsResponse) => {
        if (this.isDestroyed) {
          return;
        }
        const response = result.response;
        let items: DownSensor[] = response?.items || [];
        if (result.isExport) {

          items = items.map(item => ({
            ...item,
            updatedTs: this.getTimestamp(item.updatedTs),
            allStatus: Object.entries(item.status).map(([key, value]) => `${this.getTimestamp(key)}: ${value}`).join(', ')
          }));

          this.doExport(items);
        } else {
          const data = items.map((x: DownSensor) => {
            return {
              sensorId: x.SensorId,
              sensorName: x.SensorName,
              ip: x.ip,
              networkName: x.networkName,
              firmware: x.firmware,
              batteryLvl: x.batteryLvl,
              sensorType: x.sensorTypeName,
              status: Object.entries(x.status).map(([key, value]) => `${this.getTimestamp(key)}: ${value}`),
              sensorNote: x.sensorNote,
              lastLogTs: x.lastLogTs,
              updatedTs: x.updatedTs,
              selectedStatus: Object.entries(x.status).map(([key, value]) => `${this.getTimestamp(key)}: ${value}`)[0]
            };
          });
          this.totalCount = response?.totalCount;
          this.dataSource = new MatTableDataSource(data);
          this.setSelections();
        }
      }));
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name;
    this.loadDownSensors(true);
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.sensorIdFilter.reset('', opts);
    this.networkNameFilter.reset('', opts);
    this.sensorTypeFilter.reset('', opts);
    this.filters = {};
    this.loadDownSensors(true);
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  onExport(format: string): void {
    this.exportFormat = format;
    this.loadDownSensors(false, true);
  }

  private doExport(data: DownSensor[]): void {
    const columns = this.exportColumns.filter(x => this.headers.includes(x.key));
    exportAs(this.exportFormat, data, columns, 'DownSensors');
  }

  cancelExport(): void {
    if (!this.bll.exporting) {
      return;
    }
    this.bll.stopSubscription('areasExportSub');
    this.bll.toast.showSnackbar({ message: 'Export canceled', panelClass: 'info' });
  }

  allowed(area: DownSensorVM): boolean {
    const locations = this.bll.allowedLocations || [];
    return false;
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
    const rows = this.tableData.filter(x => ids.includes(x.sensorId)).map(x => x.sensorId);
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

  toggle(row: DownSensorVM): void {
    const selection = this.selection;
    if (!selection) {
      return;
    }
    selection.toggle(row.sensorId);
    //this.updateRoute();
  }

  isSelected(row: DownSensorVM): boolean {
    const selection = this.selection;
    return selection && selection.isSelected(row.sensorId);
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
    const rows = this.tableData.map(x => x.sensorId);
    selection.select(...rows);
    //this.updateRoute();
  }

  private updateRoute(): void {
    this.preventSelection = true;
    let ids: string[] = this.allSelectionIds;
    const params = this.selectedDownSensors;
    if (params) {
      const rows = this.tableData.map(x => x.sensorId);
      const others = params.split(',').filter(x => !rows.includes(x));
      ids = Array.from(new Set(ids.concat(others)));
    }
    const queryParams: any = ids.length ? { selectedDownSensors: ids.join() } : undefined;
    this.bll.router.navigate([], {
      relativeTo: this.bll.route, // stay on same route
      queryParams: queryParams
    }).then(() => this.preventSelection = false);
  }

  getTimestamp(updatedTs): string {
    return updatedTs ? this.moment(updatedTs).format('MMM DD, YYYY, hh:mm A') : '';
  }

  getImageUrl(batteryLvl: number): string {
    if (batteryLvl <= 0) {
      return './../assets/icons/battery/battery_0.png';
    } else if (batteryLvl <= 20) {
      return './../assets/icons/battery/battery_1.png';
    } else if (batteryLvl <= 40) {
      return './../assets/icons/battery/battery_2.png';
    } else if (batteryLvl <= 60) {
      return './../assets/icons/battery/battery_3.png';
    } else if (batteryLvl <= 80) {
      return './../assets/icons/battery/battery_4.png';
    } else if (batteryLvl <= 100) {
      return './../assets/icons/battery/battery_full.png';
    }
  }

  updateSensor(): void {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }

    const data: any = {
      title: 'Confirmation',
      question: 'Please confirm that the selected sensors are set to active.',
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

        const url = 'sensor/update-status';
        const formData = new FormData();
        const sensors = this.selection.hasValue() ? this.selection.selected.join() : '';
        formData.append('sensors', sensors);

        this.addSubscription(this.bll.api.post(url, formData)
          .pipe(
            take(1),
            finalize(() => this.busy = false)
          )
          .subscribe({
            next: () => {
              const message: string = 'Updated successfully';
              this.bll.toast.showSnackbar({ message, panelClass: 'success' });
              this.loadDownSensors();
            },
            error: this.bll.errorFn
          })
        );
      });
  }

  viewSensor(a: DownSensorVM, event?: any): void {
    this.stopEvent(event);
    this.nav.navigateForward(`sensors/view-sensor/${a.sensorId}`);
  }

}
