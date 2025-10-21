import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { BehaviorSubject } from 'rxjs';
import * as XLSX from 'xlsx';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { BaseReport } from '../base.report';
import { AreaPerformanceBll } from './area-performance.bll';

@Component({
  standalone: true,
  selector: 'app-area-performance',
  templateUrl: './area-performance.page.html',
  styleUrls: ['./area-performance.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    // Material
    MatDateRangeModule
  ],
  providers: [ChartService, AreaPerformanceBll]
})
export class AreaPerformancePage extends BaseReport implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;

  @ViewChild(MatSort) sort: MatSort;

  isMobileDevice: boolean;

  isLoading: boolean;

  isChartsLoading: boolean;

  isDownloading = new BehaviorSubject<boolean>(false);

  start: string;

  end: string;

  selectOptions: any;

  selectLabelOptions: any;

  tooltip_Time = 0;

  tooltip_Occupancy = 0;

  tooltip_People = 0;

  tooltip_Area = 0;

  interval = 'day';

  responseTableData: any;

  sortedTableData: any;

  form: FormGroup;

  showtimeUsedChart: boolean = false;

  showavgPeopleChart: boolean = false;

  showaverageOccupancyChart: boolean = false;

  showTable: boolean = false;

  showDiv: boolean = false;

  tableData: any;

  timeUsedChart: any;

  averageOccupancyChart: any;

  avgPeopleChart: any;

  displayedColumns: any[] = [
    'interval',
    'buildingName',
    'floor',
    'areaName',
    'areaType',
    'timeUsed',
    'avgOccupancy',
    'avgPeople',
    'maxPeople',
    'capacity',
    'amenities'
  ];

  dataSource: MatTableDataSource<any>;

  get isOperationRunning(): boolean {
    return this.isLoading || this.isChartsLoading;
  }

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: AreaPerformanceBll,
    private formBuilder: FormBuilder
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();

    this.form = this.formBuilder.group({
      locationId: [],
      buildingId: []
    });
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isChartsLoading$.subscribe(x => this.isChartsLoading = x));
    this.start = this.moment().format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');

    this.bll.storage.getReportsWeekdays().then((weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays
      }
    }))
    this.bll.loadSensorAssets(this.form).then(() => {
      this.bll.storage.getReportsData().then((data: any) => {
        if (data?.location) {
          const location = this.bll.assets.locations.find((x: any) => x.locationId === data.location.locationId);
          if (location) {
            this.form.controls['locationId'].setValue(location.locationId, { emitEvent: false });
            this.bll.location = location.locationId;
            if (this.bll.location) {
              this.bll.onLocationChanged({ detail: { value: this.bll.location } });
              if (data.building) {
                const building = this.bll.assets.buildings.find((x: any) => x.buildingId == data.building.buildingId);
                if (building) {
                  this.form.controls['buildingId'].setValue(building.buildingId, { emitEvent: false });
                  this.bll.building = building.buildingId;
                  this.bll.onBuildingsChanged({ detail: { value: this.bll.building } });
                }
              }
            }
          }
        }
      })
    });
  }

  private createTimeUsedChart(): void {
    this.addSubscription(this.bll.timeUsed$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.showtimeUsedChart = true;
      this.initChart('TimeChart', res);
    }));
  }

  private getAreaPerformanceData(): void {
    this.addSubscription(this.bll.areaPerformanceData$.subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      if (res) {
        this.responseTableData = res
        this.tableData = res.sort((a: any, b: any) => {
          if (a.start == b.start) {
            if (a.buildingName == b.buildingName) {
              if (a.floor == b.floor) {
                return a.areaName > b.areaName ? 1 : -1;
              } else {
                return a.floor > b.floor ? 1 : -1;
              }
            } else {
              return a.buildingName > b.buildingName ? 1 : -1;
            }
          } else {
            return this.moment(a.start).toDate() > this.moment(b.start).toDate() ? 1 : -1;
          }
        })
        this.sort.direction = 'asc';
        this.setTableData();
      }
    }));
  }

  setTableData(): void {
    if (this.tableData) {
      this.dataSource = null;
      this.dataSource = new MatTableDataSource(this.tableData);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.showTable = true;
    }
  }

  //#region Interval Break Downs
  intervalBreakDowns(start: any): any {
    switch (this.interval) {
      case 'day': {
        return `${this.moment(start).format('MM-DD-YYYY')}`;
      }
      case 'week': {
        return `${this.moment(start).startOf('week').format('MM-DD-YY')} to ${this.moment(start).endOf('week').format('MM-DD-YY')}`;
      }
      case 'month': {
        return `${this.moment(start).format('MM-YYYY')}`;
      }
      case 'hour': {
        return `${this.moment(start).format('MM-DD-YYYY hh:mma')}  -  ${this.moment(start).add(1, 'hours').format('hh:mma').toString()}`
      }
      default: {
        return `${this.moment(start).format('MM-DD-YYYY')}`;
      }
    }
  }

  sortData(e: any): void {
    if (e.direction == 'asc' || e.direction == 'desc') {
      this.tableData = this.tableData.sort((a: any, b: any) => {
        if (e.active == 'interval') {
          if (a.start == b.start) {
            if (a.buildingName == b.buildingName) {
              if (a.floor == b.floor) {
                return a.areaName > b.areaName ? 1 : -1;
              } else {
                return a.floor > b.floor ? 1 : -1;
              }
            } else {
              return a.buildingName > b.buildingName ? 1 : -1;
            }
          } else {
            if (e.direction == 'asc') {
              return this.moment(a.start).toDate() > this.moment(b.start).toDate() ? 1 : -1;
            } else {
              return this.moment(a.start).toDate() > this.moment(b.start).toDate() ? -1 : 1;
            }
          }
        }
        else {

          if (a.areaName == b.areaName) {
            if (a.start == b.start) {
              if (a.buildingName == b.buildingName) {
                return a.floor > b.floor ? 1 : -1;
              } else {
                return a.buildingName > b.buildingName ? 1 : -1;
              }
            } else {
              return this.moment(a.start).toDate() > this.moment(b.start).toDate() ? 1 : -1;
            }
          } else {
            if (e.direction == 'asc') {
              return a.areaName > b.areaName ? 1 : -1;
            } else {
              return a.areaName > b.areaName ? -1 : 1;
            }
          }
        }
      });
      this.setTableData();
    }
  }

  exportExcel(): void {
    this.isDownloading.next(true)
    const dataToExport = this.tableData
      .map(x => ({
        'Interval': this.intervalBreakDowns(x.interval),
        'Building Name': x.buildingName,
        'Floor': x.floor,
        'Area Name': x.areaName,
        'Area Type': x.areaType,
        'Time Used(%)': x.timeUsed,
        'Avg. Occupancy(%)': x.avgOccupancy,
        'Avg. People': x.avgPeople,
        'Max. People': x.maxPeople,
        'Capacity': x.capacity,
        'Amenities': x.amenities
      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'Area-Performance-by-area.xlsx');
    this.isDownloading.next(false)
  }

  private createAverageOccupancyChart(): void {
    this.addSubscription(this.bll.avgOccupancy$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.showaverageOccupancyChart = true;
      this.initChart('AvgOccupancyChart', res);
    }));
  }

  private createAveragePeopleChart(): void {
    this.addSubscription(this.bll.avgPeople$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.showavgPeopleChart = true
      this.initChart('PeopleChart', res);
    }));
  }

  private subscribeData(): void {
    this.createTimeUsedChart();
    this.createAverageOccupancyChart();
    this.createAveragePeopleChart();
    this.getAreaPerformanceData();
  }

  onSearch(): void {
    if (this.interval == 'hour' && (this.bll.dateRange.from != this.bll.dateRange.to)) {
      this.bll.toast.presentToast('You are allowed to select only one day for interval: Hour', 2000, 'warn');
    } else {
      this.bll.onSearchButtonClick(this.interval);
    }
  }

  async downloadAsPdf() {
    const pdf = new jsPDF('p', 'cm');
    const pageWidth = pdf.internal.pageSize.width;

    const dataUrl1 = await htmlToImage.toPng(document.getElementById('filter-chart1'), { quality: 1, height: document.getElementById('filter-chart1').offsetWidth, width: document.getElementById('filter-chart1').offsetWidth });
    const dataUrl2 = await htmlToImage.toPng(document.getElementById('charts'), { quality: 1, height: document.getElementById('charts').offsetWidth, width: document.getElementById('charts').offsetWidth });
    pdf.text('Area Performance', (pageWidth / 2) - 1.5, 1, null, { fontSize: 16, bold: true });
    pdf.addImage(dataUrl1, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.addPage();
    pdf.addImage(dataUrl2, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.save('AreaPerformance.pdf')
  }

  mouseleave(index: number): void {
    switch (index) {
      case 0: this.tooltip_Time = 0; break;
      case 1: this.tooltip_Occupancy = 0; break;
      case 2: this.tooltip_People = 0; break;
      case 3: this.tooltip_Area = 0; break;
    }
  }

  mouseover(index: number): void {
    switch (index) {
      case 0: this.tooltip_Time = 1; break;
      case 1: this.tooltip_Occupancy = 1; break;
      case 2: this.tooltip_People = 1; break;
      case 3: this.tooltip_Area = 1; break;
    }
  }

}
