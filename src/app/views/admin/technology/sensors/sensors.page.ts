import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { ActivatedRoute, Params, Router } from '@angular/router';
import { NavController } from '@ionic/angular';
import { debounceTime, take } from 'rxjs';
import { BasePage } from '../../../../commons/base.page';
import { ExportColumn, SortColumn, exportAs } from '../../../../utils/export';
import { isNullOrEmpty } from '../../../../utils/utils';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { SensorDialogComponent } from './sensor-dialog/sensor-dialog.component';
import { SensorsBll } from './sensors.bll';
import {
  FilterParams,
  QueryParams,
  Sensor,
  SensorType,
  SensorVM,
  SensorsResponse
} from './sensors.model';

const VUAI_SENSOR = 'VUAI_SENSOR';

@Component({
  standalone: false,
  selector: 'app-sensors',
  templateUrl: './sensors.page.html',
  styleUrls: ['./sensors.page.scss'],
  providers: [SensorsBll]
})
export class SensorsPage extends BasePage implements OnInit {

  private filters: FilterParams = {};

  private sortColumn: string;

  private sortDirection: string;

  private exportFormat: string;

  private params: Params = {};

  isLoading: boolean;

  busy: boolean;

  headers: string[];

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  SensorIdFilter = new FormControl();

  sensorNameFilter = new FormControl();

  ipFilter = new FormControl();

  isMonitoredFilter = new FormControl();

  isMappedFilter = new FormControl();

  areaFilter = new FormControl();

  sensorTypeNameFilter = new FormControl();

  networkFilter = new FormControl();

  batteryLvlFilter = new FormControl();

  modeFilter = new FormControl();

  dataSource: MatTableDataSource<SensorVM> = new MatTableDataSource();

  extraHeaderColumns: string[] = [
    'header-index',
    'header-SensorId',
    'header-sensorName',
    'header-ip',
    'header-isMonitored',
    'header-isMapped',
    'header-area',
    'header-sensorTypeName',
    'header-network',
    'header-lastLogTs',
    'header-signalLvl',
    'header-batteryLvl',
    'header-firmware',
    'header-mode',
    'header-actions'
  ];

  displayedColumns: string[] = [
    'index',
    'SensorId',
    'sensorName',
    'ip',
    'isMonitored',
    'isMapped',
    'area',
    'sensorTypeName',
    'network',
    'lastLogTs',
    'signalLvl',
    'batteryLvl',
    'firmware',
    'mode',
    'actions'
  ];

  sortColumns: SortColumn[] = [
    { name: 'SensorId', key: 'SensorId' },
    { name: 'sensorName', key: 'sensorName' },
    { name: 'ip', key: 'ip' },
    { name: 'isMonitored', key: 'isMonitored' },
    { name: 'isMapped', key: 'isMapped' },
    { name: 'area', key: 'area' },
    { name: 'sensorTypeName', key: 'sensorTypeName' },
    { name: 'network', key: 'network' },
    { name: 'lastLogTs', key: 'lastLogTs' },
    { name: 'signalLvl', key: 'signalLvl' },
    { name: 'batteryLvl', key: 'batteryLvl' },
    { name: 'firmware', key: 'firmware' }
  ];

  exportColumns: ExportColumn[] = [
    { name: 'SensorId', key: 'SensorId' },
    { name: 'Sensor Name', key: 'sensorName' },
    { name: 'IP', key: 'ip' },
    { name: 'Monitored?', key: 'isMonitored' },
    { name: 'Mapped?', key: 'isMapped' },
    { name: 'Area', key: 'area' },
    { name: 'Sensor Type', key: 'sensorTypeName' },
    { name: 'Network', key: 'network' },
    { name: 'Last Log Ts', key: 'lastLogTs' },
    { name: 'Signal', key: 'signalLvl' },
    { name: 'Battery', key: 'batteryLvl' },
    { name: 'Firmware', key: 'firmware' },
    { name: 'Mode', key: 'mode' },
    { name: 'Last Note', key: 'lastNote' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): SensorVM[] {
    return this.dataSource?.data;
  }

  get hasTableData(): boolean {
    return !!this.tableData;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && this.headers?.length && !!this.dataSource;
  }

  get canUpdate(): boolean {
    return true;
  }

  private get sensorTypes(): SensorType[] {
    return this.bll.sensorTypes || [];
  }

  private get defaultSensorTypeId(): string | undefined {
    const found = this.sensorTypes.find(x => x.sensorTypeName == VUAI_SENSOR);
    return found?.SensorTypeId;
  }

  constructor(
    public bll: SensorsBll,
    private router: Router,
    private dialog: MatDialog,
    private route: ActivatedRoute,
    private nav: NavController,
    private datePipe: DatePipe
  ) {
    super(bll);
  }

  ngOnInit(): void {

    this.headers = this.exportColumns.map(x => x.key);

    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.addSubscription(this.route.queryParams.subscribe(params => {
      this.params = params;
    }));

    this.subscribeData();

    this.addSubscription(this.bll.networks$.subscribe(() => {
      this.handleQueryParams();
    }));

    this.addSubscription(this.bll.sensorTypes$.subscribe(_res => {
      this.sensorTypeNameFilter.setValue(this.defaultSensorTypeId);
    }));

    this.bll.loadAssets();

    this.initializeFilters();
  }

  private initializeFilters(): void {

    // Centralize filter subscription logic
    this.subscribeToFilter(this.SensorIdFilter, 'SensorId');
    this.subscribeToFilter(this.sensorNameFilter, 'sensorName');
    this.subscribeToFilter(this.ipFilter, 'ip');
    this.subscribeToFilter(this.isMonitoredFilter, 'isMonitored');
    this.subscribeToFilter(this.isMappedFilter, 'isMapped');
    this.subscribeToFilter(this.areaFilter, 'areaName');
    this.subscribeToFilter(this.networkFilter, 'NetworkId');
    this.subscribeToFilter(this.batteryLvlFilter, 'battery');
    this.subscribeToFilter(this.modeFilter, 'mode');

    // Handle sensor type filter separately for column management
    this.addSubscription(
      this.sensorTypeNameFilter.valueChanges
        .pipe(debounceTime(200)).subscribe((SensorTypeId: string) => {
          this.handleSensorTypeFilter(SensorTypeId);
        })
    );
  }

  private subscribeToFilter(filterControl: AbstractControl, filterKey: string): void {
    const debounce = debounceTime(200);
    this.addSubscription(
      filterControl.valueChanges.pipe(debounce).subscribe((value: string) => {
        this.onFilter({ [filterKey]: value });
      })
    );
  }

  private handleSensorTypeFilter(SensorTypeId: string): void {
    const selectedSensorType = SensorTypeId && this.sensorTypes.find(x => x.SensorTypeId == SensorTypeId);
    const sensorTypeName = selectedSensorType?.sensorTypeName || VUAI_SENSOR;

    this.resetColumns();

    // Modify columns based on the sensorTypeName
    const columnMap = {
      'VUAI_SENSOR': ['signalLvl'],
      'MONNIT_PIR': ['ip', 'firmware', 'mode'],
      'OCCUPANCY_SENSOR': ['signalLvl', 'batteryLvl'],
      'XOVIS_SENSOR': ['signalLvl', 'batteryLvl'],
      'MS_PIR': ['ip', 'firmware', 'mode']
    };

    this.filterColumns(columnMap[sensorTypeName] || ['signalLvl']);

    this.onFilter({ SensorTypeId });
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadSensors();
  }

  private handleQueryParams(): void {
    if (this.params.SensorId) {
      this.filters.SensorId = this.params.SensorId;
    }
    if (this.params.NetworkId) {
      this.networkFilter.setValue(this.params.NetworkId);
    }
    if (this.params.battery) {
      this.batteryLvlFilter.setValue(this.params.battery);
    }
    if (this.params.SensorTypeId) {
      this.sensorTypeNameFilter.setValue(this.params.SensorTypeId);
    }
  }

  // This method resets the arrays to their original values
  private resetColumns(): void {
    this.extraHeaderColumns = [
      'header-index',
      'header-SensorId',
      'header-sensorName',
      'header-ip',
      'header-isMonitored',
      'header-isMapped',
      'header-area',
      'header-sensorTypeName',
      'header-network',
      'header-lastLogTs',
      'header-signalLvl',
      'header-batteryLvl',
      'header-firmware',
      'header-mode',
      'header-actions'
    ];

    this.displayedColumns = [
      'index',
      'SensorId',
      'sensorName',
      'ip',
      'isMonitored',
      'isMapped',
      'area',
      'sensorTypeName',
      'network',
      'lastLogTs',
      'signalLvl',
      'batteryLvl',
      'firmware',
      'mode',
      'actions'
    ];

    this.sortColumns = [
      { name: 'SensorId', key: 'SensorId' },
      { name: 'sensorName', key: 'sensorName' },
      { name: 'ip', key: 'ip' },
      { name: 'isMonitored', key: 'isMonitored' },
      { name: 'isMapped', key: 'isMapped' },
      { name: 'areaName', key: 'area' },
      { name: 'sensorTypeName', key: 'sensorTypeName' },
      { name: 'network', key: 'network' },
      { name: 'lastLogTs', key: 'lastLogTs' },
      { name: 'signalLvl', key: 'signalLvl' },
      { name: 'sensorBatteryLvlCalc', key: 'batteryLvl' },
      { name: 'firmware', key: 'firmware' }
    ];

    this.exportColumns = [
      { name: 'SensorId', key: 'SensorId' },
      { name: 'Sensor Name', key: 'sensorName' },
      { name: 'IP', key: 'ip' },
      { name: 'Monitored?', key: 'isMonitored' },
      { name: 'Mapped?', key: 'isMapped' },
      { name: 'Area', key: 'area' },
      { name: 'Sensor Type', key: 'sensorTypeName' },
      { name: 'Network', key: 'network' },
      { name: 'Last Log Ts', key: 'lastLogTs' },
      { name: 'Signal', key: 'signalLvl' },
      { name: 'Battery', key: 'batteryLvl' },
      { name: 'Firmware', key: 'firmware' },
      { name: 'Mode', key: 'mode' },
      { name: 'Last Note', key: 'lastNote' }
    ];
  }

  private filterColumns(columnsToRemove: string[]) {
    // Remove the specified columns from all arrays
    this.extraHeaderColumns = this.extraHeaderColumns.filter(col => !columnsToRemove.some(remCol => col.includes(remCol)));
    this.displayedColumns = this.displayedColumns.filter(col => !columnsToRemove.includes(col));
    this.sortColumns = this.sortColumns.filter(col => !columnsToRemove.includes(col.key));
    this.exportColumns = this.exportColumns.filter(col => !columnsToRemove.includes(col.key));
    this.headers = this.exportColumns.map(x => x.key);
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
    this.loadSensors(true);
  }

  private loadSensors(reset?: boolean, isExport?: boolean): void {
    const params = new QueryParams(isExport);
    params.filters = this.filters || {};
    if (!isExport) {
      if (reset) this.pageIndex = 0;
      params.page = this.pageIndex + 1; // page is 1-based
      params.limit = this.pageSize;
      if (!params.filters?.SensorTypeId) {
        params.filters.SensorTypeId = this.defaultSensorTypeId;
      }
    }
    else {
      params.limit = this.totalCount;
    }

    if (this.sortColumn && this.sortDirection) {
      params.sort = this.sortColumn;
      params.order = this.sortDirection;
    }

    this.bll.loadSensors(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.sensors$
      .subscribe((result: SensorsResponse) => {
        if (this.isDestroyed) {
          return;
        }
        const response = result.response;
        let items: Sensor[] = response?.items || [];

        const data = items.map((x: Sensor) => {
          return {
            SensorId: x.SensorId,
            sensorName: x.sensorName,
            ip: x.ip,
            isMonitored: x.isMonitored === '1' ? 'Yes' : 'No',
            isMapped: x.isMapped === '1' ? 'Yes' : 'No',
            area: x.areaName ?? '',
            sensorTypeName: x.sensorTypeName ?? '',
            network: x.networkName ?? '',
            lastLogTs: x.lastLogTsDiff,
            signalLvl: x.signalLvl,
            batteryLvl: x.sensorBatteryLvlCalc,
            firmware: x.firmware,
            mode: x.mode ?? '',
            NetworkId: x.NetworkId,
            SensorTypeId: x.SensorTypeId ?? '',
            lastNote: x.lastNote ?? ''
          };
        });

        if (result.isExport) {
          this.doExport(data);
        }

        this.totalCount = response?.totalCount;
        this.dataSource = new MatTableDataSource(data);
      }));
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction;
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name;
    this.loadSensors(true);
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.SensorIdFilter.reset('', opts);
    this.sensorNameFilter.reset('', opts);
    this.ipFilter.reset('', opts);
    this.isMonitoredFilter.reset('', opts);
    this.isMappedFilter.reset('', opts);
    this.areaFilter.reset('', opts);
    this.networkFilter.reset('', opts);
    this.batteryLvlFilter.reset('', opts);
    this.modeFilter.reset('', opts);

    this.filters = {};

    this.sensorTypeNameFilter.reset(this.defaultSensorTypeId); // Set default value
  }

  rowIndex(i: number): number {
    return (this.pageIndex * this.pageSize) + (i + 1);
  }

  onExport(format: string): void {
    this.exportFormat = format;
    this.loadSensors(false, true);
  }

  private doExport(data: any): void {
    const columns = this.exportColumns.filter(x => this.headers.includes(x.key));
    exportAs(this.exportFormat, data, columns, 'Sensors');
  }

  cancelExport(): void {
    if (!this.bll?.exporting) {
      return;
    }
    this.bll.stopSubscription('areasExportSub');
    this.bll.toast.showSnackbar({ message: 'Export canceled', panelClass: 'info' });
  }

  getTimestamp(utcDateString: string | null | undefined): string | null {
    if (!utcDateString) {
      // Handle null or empty input
      return '';
    }

    // Convert the non-ISO format string to ISO format
    const isoDateString = utcDateString.replace(' ', 'T') + 'Z';

    // Create a Date object from the ISO string
    const utcDate = new Date(isoDateString);

    // Check if the date is valid
    if (isNaN(utcDate.getTime())) {
      return '';
    }

    // Format the local date and time
    const localDateString = this.datePipe.transform(utcDate, 'MMM d, yyyy, hh:mm a');

    return localDateString;
  }

  signalLevelImage(level: number): string | undefined {
    if (level <= 100 && level > 75) {
      return 'signal_full.png';
    } else if (level <= 75 && level > 50) {
      return 'signal_3.png';
    } else if (level <= 50 && level > 25) {
      return 'signal_2.png';
    } else if (level <= 25 && level > 0) {
      return 'signal_1.png';
    } else if (level == 0) {
      return 'signal_none.png';
    }
    return undefined;
  }

  viewSensor(sensor: Sensor, _event?: any) {
    this.nav.navigateForward(`sensors/view-sensor/${sensor.SensorId}`);
  }

  editSensor(sensor: Sensor, _event?: any) {
    this.nav.navigateForward(`sensors/edit-sensor/${sensor.SensorId}`);
  }

  deleteSensor(sensor: Sensor, _event?: any) {
    const dialogId = 'delete-confirmation-dialog';
    let dialogRef = this.dialog.getDialogById(dialogId);
    if (dialogRef) {
      return;
    }
    const data: any = {
      title: 'Delete Sensor',
      question: `Are you sure you want to delete sensor id <strong>${sensor.SensorId}<strong>?`,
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
        this.bll.deleteSensor(sensor, () => {
          this.bll.toast.showSnackbar({
            message: 'Deleted successfully',
            panelClass: 'success'
          });
          this.loadSensors(true);
        });
      });
  }

  createSensor(): void {
    const data = { sensor: {}, flow: 'create' };
    this.openDialog(data);
  }

  uploadSensor(): void {
    this.router.navigate(['/sensors/upload-sensors']);
  }

  private openDialog(data: any): void {
    const dialog = this.dialog.open(SensorDialogComponent, {
      data: data,
      width: '520px',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: SensorVM) => {
        if (!result) {
          return;
        }
        this.loadSensors();
      });
  }

}
