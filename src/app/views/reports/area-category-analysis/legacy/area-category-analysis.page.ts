import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule, NavController } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { ChartEvent } from '../../../../commons/events/chart.event';
import { ChartService } from '../../../../services/chart/chart.service';
import { DeviceService } from '../../../../services/device/device.service';
import { baseUrl } from '../../../../utils/utils';
import { MatDateRangeModule } from '../../../shared/fields/material/date-range/date-range.module';
import { BaseReport } from '../../base.report';
import { AreaCategoryAnalysisBll } from './area-category-analysis.bll';

@Component({
  standalone: true,
  selector: 'app-area-category-analysis-legacy',
  templateUrl: './area-category-analysis.page.html',
  styleUrls: ['./area-category-analysis.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatDateRangeModule
  ],
  providers: [ChartService, AreaCategoryAnalysisBll]
})
export class AreaCategoryAnalysisPage extends BaseReport implements OnInit {

  @ViewChild('paginatorAreaType') paginatorAreaType: MatPaginator;

  @ViewChild('paginatorArea') paginatorArea: MatPaginator;

  @ViewChild('matSortArea') sortArea: MatSort;

  @ViewChild('matSortAreaType') sortAreaType: MatSort;

  isMobileDevice: boolean;

  isLoading: boolean;

  isResponseLoading: boolean;

  panelOpenState = false;

  start: string;

  end: string;

  selectOptions: any;

  selectLabelOptions: any;

  tooltip_Chart = 0;

  tooltip_Area = 0;

  tooltip_Area_Type = 0;

  showAreaCategoryAnalysisChart: boolean;

  showAreaTypeTable: boolean = false;

  showAreaTable: boolean = false;

  bool1: boolean = false;

  bool2: boolean = false;

  areaTableColumns: string[] = [
    'BuildingName',
    'Floor',
    'AreaName',
    'AreaType',
    'TimeUsed',
    'AvgOccupancy',
    'AvgPeople',
    'Capacity',
    'Amenities'
  ];

  areaTypeTableColumns: string[] = [
    'Date',
    'AreaType',
    'TimeUsed',
    'AvgOccupancy',
    'AvgPeople',
    'TotalCapacity',
    'AvgCapacity'
  ];

  areaTableData: any;

  areaTypeTableData: any;

  areaDataSource: MatTableDataSource<any>;

  areaTypeDataSource: MatTableDataSource<any>;

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: AreaCategoryAnalysisBll,
    private nav: NavController
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isResponseLoading$.subscribe(x => this.isResponseLoading = x));
    this.start = this.moment(new Date()).format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment(new Date()).add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.bll.storage.getReportsWeekdays().then((weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays;
      }
    }))
    this.bll.resetFields();
    this.bll.loadSensorAssets().then(() => {
      this.bll.storage.getReportsData().then((data: any) => {
        if (data?.location && data?.building && this.bll.assets.locations.length > 0 && this.bll.assets.buildings.length > 0) {
          let location = this.bll.assets.locations.find(location => location.locationId === data.location?.locationId)
          if (location) {
            this.bll.location = location.locationId
            this.bll.selectedLocationObj = location
            this.bll.onLocationChanged();
            if (this.bll.location && data.building) {
              let storage_building = this.bll.assets.buildings.find(building => building.buildingId === data.building?.buildingId)
              if (storage_building) {
                this.bll.selectedBuildingObj = storage_building;
                this.bll.selectedBuildings = [storage_building.buildingId];
                this.bll.onBuildingsChanged();
                this.bll.onFloorsSelected();
              }
            }
          }
        }
      })
    });
  }

  //#region Area Category Analysis Chart
  private areaCategoryAnalysisReport() {
    this.addSubscription(this.bll.areaCategoryAnalysis$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.showAreaCategoryAnalysisChart = true;
      const event = new ChartEvent('legendselectchanged', (params: any) => {
        const entries = Object.entries(params);
        for (let [key, value] of entries) {
          if (key == 'selected') {
            this.bll.setLegends(value);
          }
        }
      });
      this.initChart('AreaCategoryAnalysis', res, event);
    }));
  }

  //#endregion Area Category Analysis Chart
  // #region Area Table Data
  private getAreaData() {
    this.addSubscription(this.bll.areaData$.subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      if (res) {
        this.areaTableData = res.sort(
          (a, b) => {
            if (a.BuildingName === b.BuildingName) {
              if (a.Floor === b.Floor) {
                return a.AreaName > b.AreaName ? 1 : -1;
              } else {
                return a.Floor > b.Floor ? 1 : -1;
              }
            } else {
              return a.BuildingName > b.BuildingName ? 1 : -1;
            }
          });
        this.setAreaTableData()
      }
    }));
  }

  public setAreaTableData() {
    this.areaDataSource = new MatTableDataSource(this.areaTableData);
    this.areaDataSource.paginator = this.paginatorArea;
    this.areaDataSource.sort = this.sortArea;
    // this.areaDataSource.paginator = this.areatblPaging
    this.showAreaTable = true
  }

  public sortAreaData() {
    this.areaTableData = this.areaTableData.sort(
      (a, b) => {
        if (this.sortArea.direction == 'asc' || this.sortArea.direction == 'desc') {
          if (this.sortArea.active == 'BuildingName') {
            if (a.BuildingName === b.BuildingName) {
              if (a.Floor === b.Floor) {
                return a.AreaName > b.AreaName ? 1 : -1;
              } else {
                return a.Floor > b.Floor ? 1 : -1;
              }
            } else {
              if (this.sortArea.direction == 'asc') {
                return a.BuildingName > b.BuildingName ? 1 : -1;
              } else {
                return a.BuildingName > b.BuildingName ? -1 : 1;
              }
            }
          } else {
            if (this.sortArea.direction == 'asc') {
              return a[this.sortArea.active] > b[this.sortArea.active] ? 1 : -1;
            } else {
              return a[this.sortArea.active] > b[this.sortArea.active] ? -1 : 1;
            }
          }
        }
      })
    this.setAreaTableData()
  }

  exportExcelForAreaData() {
    let dataToExport = this.areaDataSource.data
      .map(obj => ({
        'Building Name': obj.BuildingName,
        'Floor': obj.Floor,
        'Area Name': obj.AreaName,
        'Area Type': obj.AreaType,
        'Time Used(%)': obj.TimeUsed,
        'Avg. Occupancy(%)': obj.AvgOccupancy,
        'Avg. People': obj.AvgPeople,
        'Capacity': obj.Capacity,
        'Amenities': obj.Amenities,

      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'by-area.xlsx');
  }

  // #endregion Area Table Data
  // #region Area Type Table Data
  private getAreaTypeData() {
    this.addSubscription(this.bll.areaTypeData$.subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      if (res) {
        this.areaTypeTableData = res.sort((a, b) => {
          if (a.Date === b.Date) {
            return a.AreaType > b.AreaType ? 1 : -1;
          } else {
            return this.moment(new Date(a.Date)) > this.moment(new Date(b.Date)) ? 1 : -1;
          }
        })
        this.setAreaTypeTableData()
      }
    }));
  }

  //#region Interval Break Downs
  intervalBreakDowns(start) {
    switch (this.bll.interval) {
      case 'day': {
        return `${this.moment(start).format('MMM. DD, YYYY')}`;
      }
      case 'week': {
        return `${this.moment(start).startOf('week').format('MM-DD-YY')} to ${this.moment(start).endOf('week').format('MM-DD-YY')}`;
      }
      case 'month': {
        return `${this.moment(start).format('MMM, YYYY')}`;
      }
      default: {
        return `${this.moment(start).format('MMM. DD, YYYY')}`;
      }
    }
  }
  //#endregion

  setAreaTypeTableData() {
    this.areaTypeDataSource = new MatTableDataSource(this.areaTypeTableData);
    this.areaTypeDataSource.paginator = this.paginatorAreaType;
    this.areaTypeDataSource.sort = this.sortAreaType;
    this.showAreaTypeTable = true
  }

  public sortAreaTypeData() {
    this.areaTypeTableData = this.areaTypeTableData.sort(
      (a, b) => {
        if (this.sortAreaType.active == 'Date') {
          if (a.Date === b.Date) {
            return a.AreaType > b.AreaType ? 1 : -1;
          } else {
            if (this.sortAreaType.direction == 'asc') {
              return this.moment(a.Date).toDate() > this.moment(b.Date).toDate() ? 1 : -1;
            } else {
              return this.moment(a.Date).toDate() > this.moment(b.Date).toDate() ? -1 : 1;
            }
          }
        } else {
          if (this.sortAreaType.direction == 'asc') {
            return a[this.sortAreaType.active] > b[this.sortAreaType.active] ? 1 : -1;
          } else {
            return a[this.sortAreaType.active] > b[this.sortAreaType.active] ? -1 : 1;
          }
        }
      })
    this.setAreaTypeTableData()
  }

  exportExcelForAreaTypeData() {
    let dataToExport = this.areaTypeDataSource.data
      .map(obj => ({
        'Date': this.intervalBreakDowns(obj.Date),
        'Area Type': obj.AreaType,
        'Time Used(%)': obj.TimeUsed,
        'Avg. Occupancy(%)': obj.AvgOccupancy,
        'Avg. People': obj.AvgPeople,
        'Total Capacity': obj.TotalCapacity,
        'Avg. Capacity': obj.AvgCapacity,

      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');

    XLSX.writeFile(workBook, 'by-area-Type.xlsx');
  }

  private subscribeData(): void {
    this.getAreaData();
    this.getAreaTypeData();
    this.areaCategoryAnalysisReport();
  }

  //#endregion Area Type Table Data
  onSearch() {
    this.bll.onSearchButtonClick();
  }

  // datepicker
  choosedDate(event) {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD')
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD')
    }
  }

  async downloadAsPdf() {
    var pdf = new jsPDF('p', 'cm');
    var pageWidth = pdf.internal.pageSize.width;
    var pageHeight = pdf.internal.pageSize.height;
    //#region Adding Filters and Chart to the PDF
    pdf.text('Area Category Analysis', (pageWidth / 2) - 2, 1, null, { fontSize: 16, bold: true });

    let dataUrl1 = await htmlToImage.toPng(document.getElementById('filter-chart'), { quality: 1, height: document.getElementById('filter-chart').offsetWidth, width: document.getElementById('filter-chart').offsetWidth });
    pdf.addImage(dataUrl1, 'PNG', 0, 2, pageWidth, pageWidth);
    //#endregion
    //#region Adding Tables to PDF
    pdf.addPage();
    let head = [['Date', 'Area Type', 'Time Used(%)', 'Avg. Occupancy(%)', 'Avg. People', 'Total Capacity', 'Avg. Capacity']];
    let data = this.areaTypeDataSource.data.map((item) => {
      return Object.values({
        'Date': item.Date,
        'Area Type': item.AreaType,
        'Time Used(%)': item.TimeUsed,
        'Avg. Occupancy(%)': item.AvgOccupancy,
        'Avg. People': item.AvgPeople,
        'Total Capacity': item.TotalCapacity,
        'Avg. Capacity': item.AvgCapacity
      });
    })
    pdf.text('Area Type', 1.38, 1, null, { fontSize: 16, bold: true });
    autoTable(pdf, {
      head: head,
      body: data,
      didDrawCell: (data) => { },
    });
    pdf.addPage();
    pdf.text('Area Data', 1.38, 1, null, { fontSize: 16, bold: true });
    head = [['Building Name', 'Floor', 'Area Name', 'Area Type', 'Time Used(%)', 'Avg. Occupancy(%)', 'Avg. People', 'Capacity', 'Amenities']];
    data = this.areaDataSource.data.map((item) => {
      return Object.values(item);
    })
    autoTable(pdf, {
      head: head,
      body: data,
      didDrawCell: (data) => { },
    });
    //#endregion
    pdf.save('Area-Category-Analysis.pdf')
  }

  //mouse over event
  manageTooltip(event, selectedtbl) {
    if (event === "hoverOn") {
      if (selectedtbl === "areaTypeTbl") {
        this.tooltip_Area_Type = 1
      }
      else if (selectedtbl === "areaTbl") {
        this.tooltip_Area = 1
      }
      else if (selectedtbl === "chart") {
        this.tooltip_Chart = 1
      }
    }
    else if (event === "hoverOut") {
      if (selectedtbl === "areaTypeTbl") {
        this.tooltip_Area_Type = 0
      }
      else if (selectedtbl === "areaTbl") {
        this.tooltip_Area = 0
      }
      else if (selectedtbl === "chart") {
        this.tooltip_Chart = 0
      }
    }
  }

  getPageLink(): string {
    return `${baseUrl}/area-category-analysis`;
  }

  openNewVersion(): void {
    this.nav.navigateForward('area-category-analysis');
  }

}
