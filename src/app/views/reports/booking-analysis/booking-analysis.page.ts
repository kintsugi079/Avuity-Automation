import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { Observable } from 'rxjs';
import * as XLSX from 'xlsx';
import { ChartEvent } from '../../../commons/events/chart.event';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { BaseReport } from '../base.report';
import { BookingAnalysisBll } from './booking-analysis.bll';

@Component({
  standalone: true,
  selector: 'app-booking-analysis',
  templateUrl: './booking-analysis.page.html',
  styleUrls: ['./booking-analysis.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    ReactiveFormsModule,
    MatDateRangeModule
  ],
  providers: [ChartService, BookingAnalysisBll]
})
export class BookingAnalysisPage extends BaseReport implements OnInit {

  @ViewChild('paginatorBookingByFloorData') paginatorBookingByFloorData: MatPaginator;
  @ViewChild('paginatorBookingByAreaData') paginatorBookingByAreaData: MatPaginator;
  @ViewChild('paginatorWithoutBookingByFloorData') paginatorWithoutBookingByFloorData: MatPaginator;
  @ViewChild('paginatorWithoutBookingByAreaData') paginatorWithoutBookingByAreaData: MatPaginator;

  @ViewChild('matSortBookingByFloorData') sortBookingByFloorData: MatSort;
  @ViewChild('matSortBookingByAreaData') sortBookingByAreaData: MatSort;
  @ViewChild('matSortWithoutBookingByFloorData') sortWithoutBookingByFloorData: MatSort;
  @ViewChild('matSortWithoutBookingByAreaData') sortWithoutBookingByAreaData: MatSort;
  //#region Data Variables And Declarations

  // date picker
  interval = 'day'

  isMobileDevice: boolean;
  isLoading$: Observable<boolean>;
  isResponseLoading$: Observable<boolean>;
  panelOpenState = false;
  start: string;
  end: string;

  //booking workstation chart
  tooltip_workstation_chart = 0
  show_bookings_by_workstation_chart: boolean = false;

  //booking by hours chart
  tooltip_bkng_by_hours_chart = 0
  show_bkng_by_hours_chart: boolean = false;

  //booking in advance chart
  tooltip_bkng_in_advance_chart = 0
  show_bkng_in_advance_chart: boolean = false;

  // with booking - by floors tbl
  tooltip_bkng_by_floor = 0
  show_with_bkng_by_floor_tbl: boolean = false
  displyBkngFloorTbl: boolean = false;
  isLoadingwBkngFloorTblData$: Observable<boolean>;

  withBookingByFloorTableData
  withBookingByFloorColumns = ['sort', 'date', 'building', 'floor', 'hrsBooked', 'hrsUsed', 'timeUsed', 'totalBookableHrs', 'wkstnBooked', 'totalWkstn', 'bookedSameDay', 'bookedinAdvance'];
  displayedwithBookingByFloorColumns = [...this.withBookingByFloorColumns.slice(1)];
  withBookingByFloorDataSource: MatTableDataSource<any>;

  // with booking - by area tbl
  tooltip_bkng_by_area = 0
  show_with_bkng_by_area_tbl: boolean = false
  displyBkngAreaTbl: boolean = false;

  withBookingByAreaColumnsTableData
  withBookingByAreaColumns = ['sort', 'date', 'building', 'floor', 'areaName', 'hrsBooked', 'hrsUsed', 'timeUsed', 'amenities'];
  displayedwithBookingByAreaColumns = [...this.withBookingByAreaColumns.slice(1)];
  withBookingByAreaDataSource: MatTableDataSource<any>;

  // without booking - by floors tbl
  tooltip_wo_bkng_by_floor = 0
  show_without_bkng_by_floor_tbl: boolean = false
  displyWoBkngFloorTbl: boolean = false;

  withoutBookingByFloorColumnsTableData
  withoutBookingByFloorColumns = ['sort', 'date', 'building', 'floor', 'hrsBooked', 'hrsUsed'];
  displayedwithoutBookingByFloorColumns = [...this.withoutBookingByFloorColumns.slice(1)];
  withoutBookingByFloorDataSource: MatTableDataSource<any>;

  // with booking - by area tbl
  tooltip_wo_bkng_by_area = 0
  show_without_bkng_by_area_tbl: boolean = false
  // woBkngAreaTblData
  displyWoBkngAreaTbl: boolean = false;

  withoutBookingByAreaColumnsTableData
  withoutBookingByAreaColumns = ['sort', 'date', 'building', 'floor', 'areaName', 'hrsBooked', 'hrsUsed'];
  displayedwithoutBookingByAreaColumns = [...this.withoutBookingByAreaColumns.slice(1)];
  withoutBookingByAreaDataSource: MatTableDataSource<any>;

  intervals = [
    { id: 'day', name: 'Day' },
    { id: 'week', name: 'Week' }]

  //#endregion Data Variables And Declarations

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: BookingAnalysisBll
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.subscribeData();
    this.start = this.moment().format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment().add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.isLoading$ = this.bll.isLoading$;
    this.isResponseLoading$ = this.bll.isResponseLoading$;
    this.bll.storage.getReportsWeekdays().then((weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays
      }
    }))
    this.bll.getAssets().then(() => {
      this.bll.storage.getReportsData().then(async (data) => {
        if (data) {
          if (data.location && data.building) {
            let storage_location = this.bll.assets.locations.find(location => location.locationId === data.location?.locationId)
            if (storage_location) {
              this.bll.selectedLocationObj = storage_location
              await this.bll.onLocationChanged(storage_location.locationId).then(() => {
                if (this.bll.location && this.bll.location != 0) {
                  let storage_building = this.bll.assets.buildings.find(building => building.buildingId === data.building?.buildingId)
                  if (storage_building) {
                    this.bll.selectedBuildingObj = storage_building
                    this.bll.onBuildingChanged(storage_building.buildingId)
                  }
                }
              })
            }
          }
        }
      })
    });
  }

  // datepicker
  choosedDate(event) {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD')
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD')
      let duration = this.momentDuration(this.moment(this.bll.dateRange.to).diff(this.moment(this.bll.dateRange.from)));
      this.intervals = [{ id: 'day', name: 'Day' }];
      if (Math.round(duration.asDays()) >= 4) {
        this.intervals.push({ id: 'week', name: 'Week' });
      }
      if (Math.round(duration.asDays()) >= 25) {
        this.intervals.push({ id: 'month', name: 'Month' });
      }

      if (duration.asDays() >= 81) {
        this.intervals = [{ id: 'week', name: 'Week' }, { id: 'month', name: 'Month' }];
        let selected_Interval = this.intervals.find(i => i.id == this.bll.interval)
        if (!selected_Interval) {
          this.bll.interval = 'week';
        }
      } else {
        this.bll.interval = this.intervals.find(i => i.id == this.bll.interval) ? this.bll.interval : this.intervals[0].id;
      }
    }
  }

  private subscribeData(): void {
    this.getWorkstationChart();
    this.getBkngByHoursChart();
    this.getBkngInAdvanceChart();
    this.getWithBookingByFloorData();
    this.getWithBookingByAreaData();
    this.getWithoutBookingByFloorData();
    this.getWithoutBookingByAreaData();
  }

  onSearch(): void {
    this.removeSorting();
    this.interval = this.bll.interval
    this.displyBkngFloorTbl = false
    this.displyBkngAreaTbl = false
    this.displyWoBkngFloorTbl = false
    this.displyWoBkngAreaTbl = false
    this.bll.onSearchButtonClick();
  }

  async downloadAsPdf() {
    var pdf = new jsPDF('p', 'cm');

    var pageWidth = pdf.internal.pageSize.width;
    var pageHeight = pdf.internal.pageSize.height;

    let dataUrl1 = await htmlToImage.toPng(document.getElementById('filter-chart1'), { quality: 1, height: document.getElementById('filter-chart1').offsetWidth, width: document.getElementById('filter-chart1').offsetWidth });
    let dataUrl2 = await htmlToImage.toPng(document.getElementById('charts'), { quality: 1, height: document.getElementById('charts').offsetWidth, width: document.getElementById('charts').offsetWidth });
    pdf.text('Booking Analysis', (pageWidth / 2) - 2, 1, null, { fontSize: 16, bold: true });
    pdf.addImage(dataUrl1, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.addPage();
    pdf.addImage(dataUrl2, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.save('BookingAnalysis.pdf')
  }

  //#region booking workstation  Chart
  private getWorkstationChart(): void {
    this.addSubscription(this.bll.workStationChart$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.show_bookings_by_workstation_chart = true;
      const event = new ChartEvent('legendselectchanged', (params: any) => {
        const entries = Object.entries(params)
        for (let [key, value] of entries) {
          if (key == 'selected') {
            this.bll.setWSLegends(value);
          }
        }
      });
      this.initChart('workstation_chart', res, event);
    }));
  }
  //#endregion booking workstation Chart

  //#region booking by hours Chart
  private getBkngByHoursChart(): void {
    this.addSubscription(this.bll.bkngByHoursChart$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.show_bkng_by_hours_chart = true;
      const event = new ChartEvent('legendselectchanged', (params: any) => {
        for (let [key, value] of Object.entries(params)) {
          if (key == 'selected') {
            this.bll.setBHLegends(value)
          }
        }
      });
      this.initChart('bkng_by_hours_chart', res, event);
    }));
  }
  //#endregion booking by hours Chart

  //#region booking in Advance Chart
  private getBkngInAdvanceChart(): void {
    this.addSubscription(this.bll.bkngInAdvanceChart$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.show_bkng_in_advance_chart = true;
      this.initChart('bkng_in_advance_chart', res);
    }));
  }
  //#endregion booking in advance Chart

  //#region Interval Break Downs
  intervalBreakDowns(start) {
    switch (this.interval) {
      case 'day': {
        return `${this.moment(start).format('MMM. DD, YYYY')}`;
      }
      case 'week': {
        var m = this.moment(start, 'YYYY-MM-DD');
        return this.momentMax([this.moment(m).startOf('week'), this.moment(this.bll.dateRange.from)]).format('MM-DD-YY') + ' to ' + this.momentMin([m.clone().endOf('week'), this.moment(this.bll.dateRange.to)]).format('MM-DD-YY');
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

  sortFunction(arrayData, sort, areaTable?) {
    let sorted_data = arrayData.sort(
      (a, b) => {
        let a_date
        let b_date
        if (this.interval == 'week') {
          a_date = this.moment(a.date).startOf('week').toDate()
          b_date = this.moment(b.date).startOf('week').toDate()
        }
        if (this.interval == 'day') {
          a_date = this.moment(a.date).toDate()
          b_date = this.moment(b.date).toDate()
        }
        if (this.interval == 'month') {
          a_date = this.moment(a.date).startOf('month').toDate()
          b_date = this.moment(b.date).startOf('month').toDate()
        }

        if (sort.active == 'date') {
          if (sort.direction == 'asc') {
            if (a_date > b_date) return 1;
            if (a_date < b_date) return -1;
          } else {
            if (a_date > b_date) return -1;
            if (a_date < b_date) return 1;
          }
          if (a.building.localeCompare(b.building) === 1) return 1;
          if (a.building.localeCompare(b.building) === -1) return -1;
          if (a.floor.localeCompare(b.floor) === 1) return 1;
          if (a.floor.localeCompare(b.floor) === -1) return -1;
          if (areaTable) {
            if (a.areaName.localeCompare(b.areaName) === 1) return 1;
            if (a.areaName.localeCompare(b.areaName) === -1) return -1;
          }
          return 0;

        } else
          if (sort.active == 'building') {
            if (sort.direction == 'asc') {
              if (a.building.localeCompare(b.building) === 1) return 1;
              if (a.building.localeCompare(b.building) === -1) return -1;
            } else {
              if (a.building.localeCompare(b.building) === 1) return -1;
              if (a.building.localeCompare(b.building) === -1) return 1;
            }
            if (a_date > b_date) return 1;
            if (a_date < b_date) return -1;
            return 0;

          } else
            if (sort.active == 'floor') {
              if (sort.direction == 'asc') {
                if (a.floor.localeCompare(b.floor) === 1) return 1;
                if (a.floor.localeCompare(b.floor) === -1) return -1;
              } else {
                if (a.floor.localeCompare(b.floor) === 1) return -1;
                if (a.floor.localeCompare(b.floor) === -1) return 1;
              }
              if (a_date > b_date) return 1;
              if (a_date < b_date) return -1;
              return 0;

            } else
              if (sort.active == 'areaName') {
                if (sort.direction == 'asc') {
                  if (a.areaName.localeCompare(b.areaName) === 1) return 1;
                  if (a.areaName.localeCompare(b.areaName) === -1) return -1;
                } else {
                  if (a.areaName.localeCompare(b.areaName) === 1) return -1;
                  if (a.areaName.localeCompare(b.areaName) === -1) return 1;
                }
                if (a_date > b_date) return 1;
                if (a_date < b_date) return -1;
                return 0;

              } else if (sort.active == 'amenities') {
                if (sort.direction == 'asc') {
                  if (a.amenities.localeCompare(b.amenities) === 1) return 1;
                  if (a.amenities.localeCompare(b.amenities) === -1) return -1;
                } else {
                  if (a.amenities.localeCompare(b.amenities) === 1) return -1;
                  if (a.amenities.localeCompare(b.amenities) === -1) return 1;
                }
                if (a_date > b_date) return 1;
                if (a_date < b_date) return -1;
                return 0;

              } else {
                if (sort.direction == 'asc') {
                  if (a[sort.active] > b[sort.active]) return 1;
                  if (a[sort.active] < b[sort.active]) return -1;
                  return 0;
                } else {
                  if (a[sort.active] > b[sort.active]) return -1;
                  if (a[sort.active] < b[sort.active]) return 1;
                  return 0;
                }
              }

      });
    return sorted_data
  }

  // #region with booking by floor Table Data
  private getWithBookingByFloorData(): void {
    this.addSubscription(this.bll.wBkngFloorTblData$.subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      if (res) {
        this.withBookingByFloorDataSource = null
        this.withBookingByFloorTableData = res
        this.sortBookingByFloorData.direction = 'asc'
        this.withBookingByFloorDataSource = null;
        this.withBookingByFloorDataSource = new MatTableDataSource(this.withBookingByFloorTableData);
        this.withBookingByFloorDataSource.paginator = this.paginatorBookingByFloorData
        this.withBookingByFloorDataSource.sort = this.sortBookingByFloorData;
      } else {
        this.withBookingByFloorDataSource = null;
      }
    }));
  }

  public sortWithBookingByFloorData() {
    this.show_with_bkng_by_floor_tbl = false
    this.withBookingByFloorTableData = this.sortFunction(this.withBookingByFloorTableData, this.sortBookingByFloorData)
    this.withBookingByFloorDataSource = null;
    this.withBookingByFloorDataSource = new MatTableDataSource(this.withBookingByFloorTableData);
    this.withBookingByFloorDataSource.paginator = this.paginatorBookingByFloorData;
    this.show_with_bkng_by_floor_tbl = true
  }

  exportExcelForWithBookingByFloorTblData() {
    let dataToExport = this.withBookingByFloorTableData
      .map(obj => ({
        'Date': this.intervalBreakDowns(obj.date),
        'Building': obj.building,
        'Floor': obj.floor,
        'Hrs Booked': obj.hrsBooked,
        'Hrs Used': obj.hrsUsed,

        'Total Bookable Hrs': obj.totalBookableHrs,
        'Wkstn Booked': obj.wkstnBooked,
        'Total Wkstn': obj.totalWkstn,
        'Booked Same Day': obj.bookedSameDay,
        'Booked in Advance': obj.bookedinAdvance,

      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'with-bookings-by-floor.xlsx');
  }
  // #endregion with booking by floor Table Data

  // #region with booking by area Table Data
  public getWithBookingByAreaData() {
    this.addSubscription(this.bll.wBkngAreaTblData$.subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      if (res) {
        this.withBookingByAreaColumnsTableData = res;
        this.sortBookingByAreaData.direction = 'asc'
        this.withBookingByAreaDataSource = null;
        this.withBookingByAreaDataSource = new MatTableDataSource(this.withBookingByAreaColumnsTableData);
        this.withBookingByAreaDataSource.paginator = this.paginatorBookingByAreaData;
        this.withBookingByAreaDataSource.sort = this.sortBookingByAreaData;
        this.show_with_bkng_by_area_tbl = true
      } else {
        this.withBookingByAreaDataSource = null;
      }
    }));
  }

  public sortWithBookingByAreaData() {
    this.show_with_bkng_by_area_tbl = false
    this.withBookingByAreaColumnsTableData = this.sortFunction(this.withBookingByAreaColumnsTableData, this.sortBookingByAreaData, true);
    this.withBookingByAreaDataSource = null;
    this.withBookingByAreaDataSource = new MatTableDataSource(this.withBookingByAreaColumnsTableData);
    this.withBookingByAreaDataSource.paginator = this.paginatorBookingByAreaData;
    this.show_with_bkng_by_area_tbl = true
  }

  exportExcelForWithBookingByAreaTblData() {
    let dataToExport = this.withBookingByAreaColumnsTableData
      .map(obj => ({
        'Date': this.intervalBreakDowns(obj.date),
        'Building': obj.building,
        'Floor': obj.floor,
        'Area': obj.areaName,
        'Hrs Booked': obj.hrsBooked,
        'Hrs Used': obj.hrsUsed,

        'Amenities': obj.amenities,

      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'with-bookings-by-area.xlsx');
  }

  // #endregion with booking by floor Table Data

  // #region without booking by floor Table Data
  public getWithoutBookingByFloorData() {

    this.addSubscription(this.bll.woBkngFloorTblData$.subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      if (res) {
        this.withoutBookingByFloorColumnsTableData = res
        this.sortWithoutBookingByFloorData.direction = 'asc'
        this.withoutBookingByFloorDataSource = null;
        this.withoutBookingByFloorDataSource = new MatTableDataSource(this.withoutBookingByFloorColumnsTableData);
        this.withoutBookingByFloorDataSource.paginator = this.paginatorWithoutBookingByFloorData
        this.withoutBookingByFloorDataSource.sort = this.sortWithoutBookingByFloorData;
        this.show_without_bkng_by_floor_tbl = true
      } else {
        this.withoutBookingByFloorDataSource = null;
      }
    }));
  }

  public sortwithoutBookingByFloorData() {
    this.show_without_bkng_by_floor_tbl = false
    this.withoutBookingByFloorColumnsTableData = this.sortFunction(this.withoutBookingByFloorColumnsTableData, this.sortWithoutBookingByFloorData)
    this.withoutBookingByFloorDataSource = null;
    this.withoutBookingByFloorDataSource = new MatTableDataSource(this.withoutBookingByFloorColumnsTableData);
    this.withoutBookingByFloorDataSource.paginator = this.paginatorWithoutBookingByFloorData;
    this.show_without_bkng_by_floor_tbl = true

  }

  exportExcelForWithoutBookingByFloorTblData() {
    let dataToExport = this.withoutBookingByFloorColumnsTableData
      .map(obj => ({
        'Date': this.intervalBreakDowns(obj.date),
        'Building': obj.building,
        'Floor': obj.floor,
        'Hrs Booked': obj.hrsBooked,
        'Hrs Used': obj.hrsUsed,
        'Time Used(%)': obj.timeUsed,

      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'without-bookings-by-floor.xlsx');
  }

  // #endregion without booking by floor Table Data

  //  #region without booking by area Table Data
  public getWithoutBookingByAreaData() {
    this.addSubscription(this.bll.woBkngAreaTblData$.subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      if (res) {
        this.withoutBookingByAreaColumnsTableData = res
        this.sortWithoutBookingByAreaData.direction = 'asc'
        this.withoutBookingByAreaDataSource = null;
        this.withoutBookingByAreaDataSource = new MatTableDataSource(this.withoutBookingByAreaColumnsTableData);
        this.withoutBookingByAreaDataSource.paginator = this.paginatorWithoutBookingByAreaData
        this.withoutBookingByAreaDataSource.sort = this.sortWithoutBookingByAreaData;
        this.show_without_bkng_by_area_tbl = true
      } else {
        this.withoutBookingByAreaDataSource = null;
      }
    }));
  }

  public sortwithoutBookingByAreaData() {
    this.show_without_bkng_by_area_tbl = false
    this.withoutBookingByAreaColumnsTableData = this.sortFunction(this.withoutBookingByAreaColumnsTableData, this.sortWithoutBookingByAreaData, true)
    this.withoutBookingByAreaDataSource = null;
    this.withoutBookingByAreaDataSource = new MatTableDataSource(this.withoutBookingByAreaColumnsTableData);
    this.withoutBookingByAreaDataSource.paginator = this.paginatorWithoutBookingByAreaData;
    this.show_without_bkng_by_area_tbl = true
  }

  exportExcelForWithoutBookingByAreaTblData() {
    let dataToExport = this.withoutBookingByAreaColumnsTableData
      .map(obj => ({
        'Date': this.intervalBreakDowns(obj.date),
        'Building': obj.building,
        'Floor': obj.floor,
        'Area Name': obj.areaName,
        'Hrs Booked': obj.hrsBooked,
        'Hrs Used': obj.hrsUsed,
        'Time Used(%)': obj.timeUsed,

      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'without-bookings-by-area.xlsx');
  }

  // #endregion without booking by floor Table Data


  //mouse over event
  manageTooltip(event, selectedtbl) {

    if (event === "hoverOn") {

      if (selectedtbl === "tooltip_wo_bkng_by_area") {
        this.tooltip_wo_bkng_by_area = 1
      }
      else if (selectedtbl === "tooltip_wo_bkng_by_floor") {
        this.tooltip_wo_bkng_by_floor = 1
      }
      else if (selectedtbl === "tooltip_bkng_by_area") {
        this.tooltip_bkng_by_area = 1
      }
      else if (selectedtbl === "tooltip_bkng_by_floor") {
        this.tooltip_bkng_by_floor = 1
      }
      else if (selectedtbl === "tooltip_bkng_in_advance_chart") {
        this.tooltip_bkng_in_advance_chart = 1
      }
      else if (selectedtbl === "tooltip_bkng_by_hours_chart") {
        this.tooltip_bkng_by_hours_chart = 1
      }
      else if (selectedtbl === "tooltip_workstation_chart") {
        this.tooltip_workstation_chart = 1
      }
    }
    else if (event === "hoverOut") {

      if (selectedtbl === "tooltip_wo_bkng_by_area") {
        this.tooltip_wo_bkng_by_area = 0
      }
      else if (selectedtbl === "tooltip_wo_bkng_by_floor") {
        this.tooltip_wo_bkng_by_floor = 0
      }
      else if (selectedtbl === "tooltip_bkng_by_area") {
        this.tooltip_bkng_by_area = 0
      }
      else if (selectedtbl === "tooltip_bkng_by_floor") {
        this.tooltip_bkng_by_floor = 0
      }
      else if (selectedtbl === "tooltip_bkng_in_advance_chart") {
        this.tooltip_bkng_in_advance_chart = 0
      }
      else if (selectedtbl === "tooltip_bkng_by_hours_chart") {
        this.tooltip_bkng_by_hours_chart = 0
      }
      else if (selectedtbl === "tooltip_workstation_chart") {
        this.tooltip_workstation_chart = 0
      }
    }
  }

  removeSorting() {
    // With Booking Floor Data Sorting & Pagination //
    this.sortBookingByFloorData.active = "sort";
    this.sortBookingByFloorData.direction = "asc";


    if (this.withBookingByFloorDataSource?.paginator)
      this.withBookingByFloorDataSource.paginator.firstPage();
    // With Booking Floor Data Sorting & Pagination //

    // With Booking Area Data Sorting & Pagination //
    this.sortBookingByAreaData.active = "sort";
    this.sortBookingByAreaData.direction = "asc";

    if (this.withBookingByAreaDataSource?.paginator)
      this.withBookingByAreaDataSource.paginator.firstPage();
    // With Booking Area Data Sorting & Pagination //

    // Without Booking Floor Data Sorting & Pagination //
    this.sortWithoutBookingByFloorData.active = "sort";
    this.sortWithoutBookingByFloorData.direction = "asc";

    if (this.withoutBookingByFloorDataSource?.paginator)
      this.withoutBookingByFloorDataSource.paginator.firstPage();
    // Without Booking Floor Data Sorting & Pagination //

    // Without Booking Area Data Sorting & Pagination //
    this.sortWithoutBookingByAreaData.active = "sort";
    this.sortWithoutBookingByAreaData.direction = "asc";

    if (this.withoutBookingByAreaDataSource?.paginator)
      this.withoutBookingByAreaDataSource.paginator.firstPage();
    // Without Booking Area Data Sorting & Pagination //
  }

}
