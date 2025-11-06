import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { PageEvent } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { debounceTime } from 'rxjs';
import { ExportColumn, exportAs } from '../../../utils/export';
import { isNullOrEmpty } from '../../../utils/utils';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { BaseReport } from '../../reports/base.report';
import { PagerComponent } from '../../shared/pager/pager.component';
import { DownSensorAreasBll } from './down-sensor-areas.bll';
import { DownSensorArea, DownSensorAreaVM, FilterParams } from './down-sensor-areas.model';

@Component({
  standalone: true,
  selector: 'app-down-sensor-areas',
  templateUrl: './down-sensor-areas.page.html',
  styleUrls: ['./down-sensor-areas.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTableModule,
    MatTooltipModule,
    PagerComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    NoDataFoundComponent
  ],
  providers: [DownSensorAreasBll]
})
export class DownSensorAreasPage extends BaseReport implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  private data: DownSensorAreaVM[]; // all data

  private filters: FilterParams = {};

  private isLoading: boolean;

  busy: boolean;

  tooltipSection1: number; // 0/1

  headers: string[];

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  areaFilter = new FormControl();

  areaTypeFilter = new FormControl();

  motionZoneFilter = new FormControl();

  sensorFilter = new FormControl();

  dataSource: MatTableDataSource<DownSensorAreaVM>;

  readonly extraHeaderColumns: string[] = [
    'header-location',
    'header-building',
    'header-floor',
    'header-area',
    'header-areaType',
    'header-motionZone',
    'header-sensor',
    'header-downOn'
  ];

  readonly displayedColumns: string[] = [
    'location',
    'building',
    'floor',
    'area',
    'areaType',
    'motionZone',
    'sensor',
    'downOn'
  ];

  readonly exportColumns: ExportColumn[] = [
    { name: 'Location', key: 'Location' },
    { name: 'Building', key: 'Building' },
    { name: 'Floor', key: 'Floor' },
    { name: 'Area', key: 'Area' },
    { name: 'Area Type', key: 'AreaType' },
    { name: 'Motion Zone', key: 'MotionZone' },
    { name: 'Sensor', key: 'Sensor' },
    { name: 'Down On', key: 'DownOn' }
  ];

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  get tableData(): DownSensorAreaVM[] {
    return this.dataSource?.data;
  }

  get totalCount(): number | undefined {
    return this.tableData?.length;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.busy;
  }

  get canSearch(): boolean {
    return !this.isOperationRunning;
  }

  get canExport(): boolean {
    return !this.isOperationRunning && !!this.headers?.length && !!this.dataSource;
  }

  constructor(public bll: DownSensorAreasBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.headers = this.exportColumns.map(x => x.key);
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));
    this.bll.loadSensorAssets();

    const debounce = debounceTime(200);
    this.addSubscription(this.areaFilter.valueChanges
      .pipe(debounce)
      .subscribe((Area: string) => {
        this.onFilter({ Area });
      }));

    this.addSubscription(this.areaTypeFilter.valueChanges
      .pipe(debounce)
      .subscribe((AreaType: string) => {
        this.onFilter({ AreaType });
      }));

    this.addSubscription(this.motionZoneFilter.valueChanges
      .pipe(debounce)
      .subscribe((MotionZone: string) => {
        this.onFilter({ MotionZone });
      }));

    this.addSubscription(this.sensorFilter.valueChanges
      .pipe(debounce)
      .subscribe((Sensor: string) => {
        this.onFilter({ Sensor });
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
    this.addSubscription(this.bll.sensors$
      .subscribe((data: DownSensorArea[]) => {
        if (this.isDestroyed) {
          return;
        }
        this.data = data.map((x: DownSensorArea) => {
          return {
            Location: x.locationName,
            Building: x.buildingName,
            Floor: x.floorName,
            Area: x.areaName,
            AreaType: x.areaTypeName,
            MotionZone: x.motionZone,
            Sensor: x.motionZone ? undefined : x.SensorId,
            DownOn: this.moment(x.lastLogTs).format('MM/DD/YY hh:mm A')
          };
        });
        this.onUpdateTable(this.data);
      }));
  }

  private updateTable(reset?: boolean): void {
    if (reset || !this.hasFilter) {
      this.onUpdateTable(this.data);
      return;
    }
    const filters = Object.entries(this.filters);
    const data = this.data.filter((x: DownSensorAreaVM) => {
      return filters.every(y => {
        const k: string = y[0];
        const v: string = y[1];
        const value: string = (x[k] || '').toString().toUpperCase();
        return v && value.includes(v.toUpperCase());
      });
    });
    this.onUpdateTable(data);
  }

  private onUpdateTable(data: DownSensorAreaVM[]): void {
    this.dataSource = new MatTableDataSource(data);
    this.dataSource.paginator = this.pager.paginator;
  }

  resetFilters(): void {
    const opts = { emitEvent: false };
    this.areaFilter.reset('', opts);
    this.areaTypeFilter.reset('', opts);
    this.motionZoneFilter.reset('', opts);
    this.sensorFilter.reset('', opts);
    this.filters = {};
    this.updateTable(true);
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
    this.updateTable();
  }

  // mouse over event
  manageTooltip(event: any, el: any): void {
    if (event === 'hoverOn') {
      if (el === 'section-1') {
        this.tooltipSection1 = 1;
      }
    }
    else if (event === 'hoverOut') {
      if (el === 'section-1') {
        this.tooltipSection1 = 0;
      }
    }
  }

  onExport(format: string): void {
    exportAs(format, this.tableData, this.headers, 'Down-Sensor-Areas');
  }

}
