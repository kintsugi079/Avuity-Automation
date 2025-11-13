import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { debounceTime } from 'rxjs';
import { ToastService } from '../../../services/toast/toast.service';
import { ExportColumn, SortColumn, exportAs } from '../../../utils/export';
import { baseUrl, isNullOrEmpty } from '../../../utils/utils';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatTimeRangeComponent } from '../../../views/shared/fields/material/time-range/time-range.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { BaseReport } from '../../reports/base.report';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { SensorPerformanceBll } from './sensor-performance.bll';
import {
  FilterParams,
  QueryParams,
  SensorPerformanceItem,
  SensorPerformanceResponse,
  SensorPerformanceVM
} from './sensor-performance.model';

@Component({
  standalone: true,
  selector: 'app-sensor-performance',
  templateUrl: './sensor-performance.page.html',
  styleUrls: ['./sensor-performance.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    PagerComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    NoDataFoundComponent,
    MatTimeRangeComponent,
    MatDateRangeModule
  ],
  providers: [SensorPerformanceBll]
})
export class SensorPerformancePage extends BaseReport implements OnInit {

  private filters: FilterParams = {};

  private sortColumn: string = 'interference';

  private sortDirection: string = 'desc';

  private exportFormat: string;

  private isLoading: boolean;

  busy: boolean;

  tooltipSection1: number; // 0/1

  headers: string[];

  totalCount: number; // default 10

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  sensorFilter = new FormControl();

  ipFilter = new FormControl();

  dataSource: MatTableDataSource<SensorPerformanceVM>;

  // date picker
  readonly isInvalidDate = (m: moment.Moment) => {
    const lastday = this.moment().subtract(1, 'days');
    return m.isAfter(lastday);
  }

  // date picker
  readonly ranges: any = {
    'Last 7 Days': [
      this.moment().subtract(7, 'days'),
      this.moment().subtract(1, 'days')
    ],
    'Last Week': [
      this.dayjs().subtract(1, 'weeks').startOf('week'),
      this.dayjs().subtract(1, 'weeks').endOf('week')
    ],
    'Last 30 Days': [
      this.moment().subtract(30, 'days'),
      this.moment().subtract(1, 'days')
    ],
    'This Month': [
      this.moment().startOf('month'),
      this.moment().subtract(1, 'days')
    ],
    'Last Month': [
      this.dayjs().subtract(1, 'month').startOf('month'),
      this.dayjs().subtract(1, 'month').endOf('month')
    ]
  };

  readonly extraHeaderColumns: string[] = [
    'header-sensor',
    'header-name',
    'header-network',
    'header-firmware',
    'header-ip',
    'header-channel',
    'header-avgUptime',
    'header-battery',
    'header-total',
    'header-ok',
    'header-interference',
    'header-autoScan',
    'header-bootUp',
    'header-corruptImg',
    'header-camIssue',
    'header-handShake',
    'header-checkIn',
    'header-configUpdate',
    'header-SleepCheckIn',
    'header-sensorFailed',
    'header-packetReconstruction',
    'header-insufficientLight',
    'header-oversizeImage',
    'header-unauthorisedSensor',
    'header-otaUpdated',
    'header-otaFailure',
    'header-star'
  ];

  readonly displayedColumns: string[] = [
    'sensor',
    'name',
    'network',
    'firmware',
    'ip',
    'channel',
    'avgUptime',
    'battery',
    'total',
    'ok',
    'interference',
    'autoScan',
    'bootUp',
    'corruptImg',
    'camIssue',
    'handShake',
    'checkIn',
    'configUpdate',
    'SleepCheckIn',
    'sensorFailed',
    'packetReconstruction',
    'insufficientLight',
    'oversizeImage',
    'unauthorisedSensor',
    'otaUpdated',
    'otaFailure',
    'star'
  ];

  private readonly sortColumns: SortColumn[] = [
    { name: 'avgUptime', key: 'avgUptime' },
    { name: 'ok', key: 'ok' },
    { name: 'interference', key: 'interference' }
  ];

  readonly exportColumns: ExportColumn[] = [
    { name: 'Sensor Id', key: 'SensorId' },
    { name: 'Sensor Name', key: 'SensorName' },
    { name: 'Network', key: 'Network' },
    { name: 'Firmware', key: 'Firmware' },
    { name: 'IP', key: 'IP' },
    { name: 'Channel', key: 'Channel' },
    { name: 'Avg. Uptime', key: 'AvgUptime' },
    { name: 'Battery', key: 'Battery' },
    { name: 'Total', key: 'Total' },
    { name: 'OK', key: 'ok' },
    { name: 'Interference', key: 'interference' },
    { name: 'Auto Scan', key: 'autoScan' },
    { name: 'Boot Up', key: 'bootUp' },
    { name: 'Corrupt Image', key: 'corruptImg' },
    { name: 'Camera Issue', key: 'camIssue' },
    { name: 'Hand Shake', key: 'handShake' },
    { name: 'Check-in', key: 'checkIn' },
    { name: 'Config Update', key: 'configUpdate' },
    { name: 'Sleep Check-in', key: 'SleepCheckIn' },
    { name: 'Sensor Failed', key: 'sensorFailed' },
    { name: 'Packet Reconstruction', key: 'packetReconstruction' },
    { name: 'Insufficient Light', key: 'insufficientLight' },
    { name: 'Oversized Image', key: 'oversizeImage' },
    { name: 'Unauthorized Sensor', key: 'unauthorisedSensor' },
    { name: 'OTA Updated', key: 'otaUpdated' },
    { name: 'OTA Failure', key: 'otaFailure' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): SensorPerformanceVM[] {
    return this.dataSource?.data;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get canSearch(): boolean {
    return !this.isOperationRunning && !!this.bll.building;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && !!this.headers?.length && !!this.dataSource;
  }

  constructor(public bll: SensorPerformanceBll, private toast: ToastService) {
    super(bll);
  }

  ngOnInit(): void {
    this.headers = this.exportColumns.map(x => x.key);
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));

    this.subscribeData();
    this.bll.loadSensorAssets();

    const debounce = debounceTime(200);
    this.addSubscription(this.sensorFilter.valueChanges
      .pipe(debounce)
      .subscribe((SensorId: string) => {
        this.onFilter({ SensorId });
      }));

    this.addSubscription(this.ipFilter.valueChanges
      .pipe(debounce)
      .subscribe((ip: string) => {
        this.onFilter({ ip });
      }));
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.loadReport();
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
    this.loadReport(true);
  }

  onTimeChange(event: any): void {
    if (event?.error) return;
    this.bll.startTime = event?.startTime;
    this.bll.endTime = event?.endTime;
  }

  private loadReport(reset?: boolean, isExport?: boolean): void {
    const params = new QueryParams(isExport);
    params.filters = this.filters;
    if (!isExport) {
      if (reset) this.pageIndex = 0;
      params.page = this.pageIndex + 1; // page is 1-based
      params.limit = this.pageSize;
    }
    params.sort = this.sortColumn;
    params.order = this.sortDirection;
    this.bll.loadSensorPerformance(params);
  }

  private subscribeData(): void {
    this.addSubscription(this.bll.sensors$
      .subscribe((result: SensorPerformanceResponse) => {
        if (this.isDestroyed) {
          return;
        }
        const response = result.response;
        const items: SensorPerformanceItem[] = response?.items || [];
        const data = items.map((x: SensorPerformanceItem) => {
          return {
            SensorId: x.SensorId,
            SensorName: x.sensorName,
            Network: x.network,
            Firmware: x.firmware,
            IP: x.ip,
            Channel: x.channel,
            Total: x.Total,
            ok: x.ok,
            interference: x.interference,
            autoScan: x.autoScan,
            bootUp: x.bootUp,
            corruptImg: x.corruptImg,
            camIssue: x.camIssue,
            handShake: x.handShake,
            checkIn: x.checkIn,
            configUpdate: x.configUpdate,
            SleepCheckIn: x.SleepCheckIn,
            sensorFailed: x.sensorFailed,
            packetReconstruction: x.packetReconstruction,
            insufficientLight: x.insufficientLight,
            oversizeImage: x.oversizeImage,
            unauthorisedSensor: x.unauthorisedSensor,
            otaUpdated: x.otaUpdated,
            otaFailure: x.otaFailure,
            AvgUptime: x.avgUptime,
            Battery: x.battery,
            floorName: x.floorName,
            Status: x.Status,
            lastLogTs: x.lastLogTs
          };
        });
        if (result.isExport) {
          this.doExport(data);
        } else {
          this.totalCount = response?.totalCount;
          this.dataSource = new MatTableDataSource(data);
        }
      }));
  }

  onSort(sort: Sort): void {
    this.sortDirection = sort.direction || 'desc';
    this.sortColumn = this.sortColumns.find(x => x.key == sort.active)?.name || 'interference';
    this.loadReport(true);
  }

  onSearch(): void {
    this.loadReport(true);
    this.bll.onSearch();
  }

  clearAll(): void {
    this.bll.clearAll();
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.sensorFilter.reset('', opts);
    this.ipFilter.reset('', opts);
    this.filters = {};
    this.loadReport(true);
  }

  // mouse over event
  manageTooltip(event: any, el: any): void {
    if (event === 'hoverOn') {
      if (el === 'section-1') {
        this.tooltipSection1 = 1;
      }
    } else if (event === 'hoverOut') {
      if (el === 'section-1') {
        this.tooltipSection1 = 0;
      }
    }
  }

  onExport(format: string): void {
    this.exportFormat = format;
    this.loadReport(false, true);
  }

  private doExport(data: SensorPerformanceVM[]): void {
    exportAs(this.exportFormat, data, this.headers, 'Sensor-Performance-Report');
  }

  exportRaw(sensor: SensorPerformanceVM): void {
    const date = this.moment(sensor.lastLogTs).format('YYYY-MM-DD');
    const url = `${this.bll.baseUrl}/VuSpace/occupancy-sensor-log/get-occupancy-sensor-log-raw-data?id=${encodeURIComponent(sensor.SensorId)}&ts=${date}`;
    window.open(url);
  }

  viewSensor(sensor: SensorPerformanceVM): void {
    const url = `${baseUrl}/sensors/view-sensor/${sensor.SensorId}`;
    window.open(url);
  }

  openLogs(): void {
    const url = `${this.bll.baseUrl}/VuSpace/vu-ai-gateway/view-logs?client=${this.bll.organization}`;
    window.open(url);
  }

}
