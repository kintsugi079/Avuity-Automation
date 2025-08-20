import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { BehaviorSubject, Observable } from 'rxjs';
import * as XLSX from 'xlsx';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';
import { ToastService } from '../../../services/toast/toast.service';
import { BaseReport } from '../base.report';
import { AreaPerformanceBll } from './area-performance.bll';
import { CommonModule } from '@angular/common';

@Component({
  standalone: false,
  selector: 'app-area-performance',
  templateUrl: './area-performance.page.html',
  styleUrls: ['./area-performance.page.scss'],
  providers: [ChartService, AreaPerformanceBll]
})
export class AreaPerformancePage extends BaseReport implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  isMobileDevice: boolean;
  isLoading$: Observable<boolean>;
  isChartsLoading$: Observable<boolean>;
  isDownloading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  panelOpenState = false;
  start: string;
  end: string;
  selectOptions: any;
  selectLabelOptions: any;
  tooltip_Time = 0;
  tooltip_Occupancy = 0
  tooltip_People = 0
  tooltip_Area = 0
  interval = 'day'
  responseTableData
  sortedTableData
  areaPerformanceForm: FormGroup;

  type: 'string';
  showtimeUsedChart: boolean = false
  showavgPeopleChart: boolean = false
  showaverageOccupancyChart: boolean = false
  showTable: boolean = false
  showDiv: boolean = false
  tableData
  timeUsedChart
  averageOccupancyChart
  avgPeopleChart
  displayedColumns = ['interval', 'buildingName', 'floor', 'areaName', 'areaType', 'timeUsed', 'avgOccupancy', 'avgPeople', 'maxPeople', 'capacity', 'amenities'];
  dataSource: MatTableDataSource<any>;

  pdfName = 'area-performance-report';

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: AreaPerformanceBll,
    private toast: ToastService,
    private formBuilder: FormBuilder,
    private storage: StorageService
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();

    this.areaPerformanceForm = this.formBuilder.group({
      locationId: [{ value: '' }],
      buildingId: [{ value: '' }],
    });
  }

  ngOnInit(): void {
    this.subscribeData();
    this.start = this.moment().format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.isLoading$ = this.bll.isLoading$;
    this.isChartsLoading$ = this.bll.isChartsLoading$;

    //await this.bll.getStorageData();
    this.storage.getReportsWeekdays().then((weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays
      }
    }))
    this.bll.getSensorAssets(this.areaPerformanceForm).then(() => {
      this.storage.getReportsData().then((data) => {
        if (data) {
          if (data.location) {
            let storage_location = this.bll.assets.locations.find(location => location.locationId === data.location?.locationId)
            if (storage_location) {
              this.areaPerformanceForm.controls['locationId'].setValue(storage_location.locationId);
              this.bll.location = storage_location.locationId
              if (data.building) {
                let storage_building = this.bll.assets.buildings.find(building => building.buildingId === data.building?.buildingId)
                if (storage_building) {
                  this.areaPerformanceForm.controls['buildingId'].setValue(storage_building.buildingId)
                  this.bll.building = storage_building.buildingId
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
        this.tableData = res.sort((a, b) => {
          if (a.start === b.start) {
            if (a.buildingName === b.buildingName) {
              if (a.floor === b.floor) {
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
        this.sort.direction = 'asc'
        this.setTableData()
      }
    }));
  }

  setTableData() {
    if (this.tableData) {
      this.dataSource = null;
      this.dataSource = new MatTableDataSource(this.tableData);
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
      this.showTable = true
    }
  }

  //#region Interval Break Downs
  intervalBreakDowns(start) {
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
  //#endregion

  //#region Sorting Table Show by Area
  sortData(e) {
    if (e.direction === 'asc' || e.direction === 'desc') {
      this.tableData = this.tableData.sort((a, b) => {
        if (e.active == 'interval') {
          if (a.start === b.start) {
            if (a.buildingName === b.buildingName) {
              if (a.floor === b.floor) {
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

          if (a.areaName === b.areaName) {

            if (a.start === b.start) {
              if (a.buildingName === b.buildingName) {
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

      })
      this.setTableData()
    }
  }
  //#endregion

  exportExcel() {
    this.isDownloading.next(true)
    let dataToExport = this.tableData
      .map(obj => ({
        'Interval': this.intervalBreakDowns(obj.interval),
        'Building Name': obj.buildingName,
        'Floor': obj.floor,
        'Area Name': obj.areaName,
        'Area Type': obj.areaType,
        'Time Used(%)': obj.timeUsed,
        'Avg. Occupancy(%)': obj.avgOccupancy,
        'Avg. People': obj.avgPeople,
        'Max. People': obj.maxPeople,
        'Capacity': obj.capacity,
        'Amenities': obj.amenities,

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
      this.toast.presentToast('You are allowed to select only one day for interval: Hour', 2000, 'warn');
    } else {
      this.bll.onSearchButtonClick(this.interval);
    }
  }

  async downloadAsPdf() {
    var pdf = new jsPDF('p', 'cm');

    var pageWidth = pdf.internal.pageSize.width;
    var pageHeight = pdf.internal.pageSize.height;

    let dataUrl1 = await htmlToImage.toPng(document.getElementById('filter-chart1'), { quality: 1, height: document.getElementById('filter-chart1').offsetWidth, width: document.getElementById('filter-chart1').offsetWidth });
    let dataUrl2 = await htmlToImage.toPng(document.getElementById('charts'), { quality: 1, height: document.getElementById('charts').offsetWidth, width: document.getElementById('charts').offsetWidth });
    pdf.text('Area Performance', (pageWidth / 2) - 1.5, 1, null, { fontSize: 16, bold: true });
    pdf.addImage(dataUrl1, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.addPage();
    pdf.addImage(dataUrl2, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.save('AreaPerformance.pdf')
  }

  mouseleave(index) {
    switch (index) {
      case 0: this.tooltip_Time = 0; break;
      case 1: this.tooltip_Occupancy = 0; break;
      case 2: this.tooltip_People = 0; break;
      case 3: this.tooltip_Area = 0; break;
    }

  }

  mouseover(index) {
    switch (index) {
      case 0: this.tooltip_Time = 1; break;
      case 1: this.tooltip_Occupancy = 1; break;
      case 2: this.tooltip_People = 1; break;
      case 3: this.tooltip_Area = 1; break;
    }
  }

  // datepicker
  choosedDate(event) {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD')
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD')
    }
  }
}
