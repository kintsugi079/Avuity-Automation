import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import { Observable } from 'rxjs';
import * as XLSX from 'xlsx';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';
import { BaseReport } from '../base.report';
import { AreaOccupancyBll } from './area-occupancy.bll';
import { CommonModule } from '@angular/common';

@Component({
  standalone: false,
  selector: 'app-area-occupancy',
  templateUrl: './area-occupancy.page.html',
  styleUrls: ['./area-occupancy.page.scss'],
  providers: [ChartService, AreaOccupancyBll]
})
export class AreaOccupancyPage extends BaseReport implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(MatSort) sort: MatSort;
  isMobileDevice: boolean;
  isLoading$: Observable<boolean>;
  isChartsLoading$: Observable<boolean>;

  panelOpenState = false;
  start: string;
  end: string;
  selectOptions: any;
  selectLabelOptions: any;
  tooltip_Occupancy = 0
  tooltip_Area_table = 0

  areaOccupancyForm: FormGroup;

  type: 'string';
  showareaOccupancyChart: boolean;
  showTable: boolean = false

  displayedColumns = ['StartTs', 'EndTs', 'LocationName', 'BuildingName', 'FloorName', 'AreaName', 'AreaType', 'AreaCategory', 'TrafficFlow'];
  dataSource: MatTableDataSource<any>;

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: AreaOccupancyBll,
    private storage: StorageService,
    private formBuilder: FormBuilder
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();
    this.areaOccupancyForm = this.formBuilder.group({
      locationId: [{ value: '' }],
      buildingId: [{ value: '' }],
    });
  }

  ngOnInit(): void {
    this.subscribeData();
    this.start = this.moment(new Date()).format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment(new Date()).add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.isLoading$ = this.bll.isLoading$;
    this.isChartsLoading$ = this.bll.isChartsLoading$;
    this.storage.getReportsWeekdays().then((weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays
      }
    }))
    this.bll.getSensorAssets(this.areaOccupancyForm).then(() => {
      this.storage.getReportsData().then((data) => {
        if (data) {
          let storage_location = this.bll.assets.locations.find(location => location.locationId === data.location?.locationId)
          if (storage_location) {
            this.areaOccupancyForm.controls['locationId'].setValue(storage_location.locationId);
            this.bll.location = storage_location.locationId
            let storage_building = this.bll.assets.buildings.find(building => building.buildingId === data.building?.buildingId)
            if (storage_building) {
              this.areaOccupancyForm.controls['buildingId'].setValue(storage_building.buildingId)
              this.bll.building = storage_building.buildingId
            }
          }
        }
      })
    });
  }

  private getAreaOccupancyData() {
    this.addSubscription(this.bll.areaOccupancyTableData$.subscribe((res) => {
      if (this.isDestroyed) {
        return;
      }
      if (res) {
        let newArr = res.sort((a, b) => {
          if ((new Date(a.StartTs)) < (new Date(b.StartTs))) {
            return -1;
          } else if ((new Date(a.StartTs)) > (new Date(b.StartTs))) {
            return 1;
          } else { // keyA == keyB
            if (a.AreaName.toLowerCase() < b.AreaName.toLowerCase()) {
              return -1;
            } else if (a.AreaName.toLowerCase() > b.AreaName.toLowerCase()) {
              return 1;
            } else {
              return 0;
            }
          }
          //return new Date(a.StartTs)> new Date(b.StartTs) ? 1 : -1;
        });
        this.dataSource = new MatTableDataSource(newArr);
        this.dataSource.sort = this.sort;
        this.dataSource.paginator = this.paginator
        this.showTable = true
      }
    }));
  }

  exportExcel() {
    let dataToExport = this.dataSource._orderData(this.dataSource.data)
      .map(obj => ({
        'Start Ts': obj.StartTs,
        'End Ts': obj.EndTs,
        'Location': obj.LocationName,
        'Building': obj.BuildingName,
        'Floor': obj.FloorName,
        'Area': obj.AreaName,
        'Area Type': obj.AreaType,
        'Area Category': obj.AreaCategory,
        'Traffic Flow': obj.TrafficFlow

      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'Area-Occupancy.xlsx');
  }

  private createAreaOccupancyChart() {
    this.addSubscription(this.bll.occupancyChart$.subscribe((res) => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.showareaOccupancyChart = true;
      this.initChart('AreaOccupancyChart', res);
    }));
  }

  sortData(sort: Sort) {
    this.dataSource.sort = this.sort;
  }

  private subscribeData(): void {
    this.createAreaOccupancyChart();
    this.getAreaOccupancyData();
  }

  onSearch() {
    this.bll.onSearchButtonClick();
  }

  async downloadAsPdf() {
    var pdf = new jsPDF('p', 'cm');
    var pageWidth = pdf.internal.pageSize.width;
    var pageHeight = pdf.internal.pageSize.height;
    let dataUrl1 = await htmlToImage.toPng(document.getElementById('dataToExport'), { quality: 1, height: document.getElementById('dataToExport').offsetWidth, width: document.getElementById('dataToExport').offsetWidth });
    pdf.text('Area Occupancy', (pageWidth / 2) - 2, 1, null, { fontSize: 16, bold: true });
    pdf.addImage(dataUrl1, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.save('AreaOccupancy.pdf')
  }

  // datepicker
  choosedDate(event) {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD')
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD')
    }
  }

  mouseleave(index) {
    switch (index) {
      case 0: this.tooltip_Occupancy = 0; break;
    }
  }

  mouseover(index) {
    switch (index) {
      case 0: this.tooltip_Occupancy = 1; break;
    }
  }
}
