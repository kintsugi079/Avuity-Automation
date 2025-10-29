import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { ChartService } from '../../../services/chart/chart.service';
import { DeviceService } from '../../../services/device/device.service';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { BaseReport } from '../base.report';
import { AreaOccupancyBll } from './area-occupancy.bll';

@Component({
  standalone: true,
  selector: 'app-area-occupancy',
  templateUrl: './area-occupancy.page.html',
  styleUrls: ['./area-occupancy.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatDateRangeModule
  ],
  providers: [ChartService, AreaOccupancyBll]
})
export class AreaOccupancyPage extends BaseReport implements OnInit {

  @ViewChild(MatPaginator) paginator: MatPaginator;

  @ViewChild(MatSort) sort: MatSort;

  isMobileDevice: boolean;

  isLoading: boolean;

  isChartsLoading: boolean;

  start: string;

  end: string;

  selectOptions: any;

  selectLabelOptions: any;

  tooltip_Occupancy = 0;

  tooltip_Area_table = 0;

  form: FormGroup;

  type: 'string';

  showareaOccupancyChart: boolean;

  showTable: boolean = false;

  displayedColumns = [
    'StartTs',
    'EndTs',
    'LocationName',
    'BuildingName',
    'FloorName',
    'AreaName',
    'AreaType',
    'AreaCategory',
    'TrafficFlow'
  ];

  dataSource: MatTableDataSource<any>;

  get isOperationRunning(): boolean {
    return this.isLoading || this.isChartsLoading;
  }

  constructor(
    private device: DeviceService,
    protected chart: ChartService,
    public bll: AreaOccupancyBll,
    private formBuilder: FormBuilder
  ) {
    super(bll, chart);
    this.isMobileDevice = this.device.isMobile();
    this.form = this.formBuilder.group({
      locationId: [{ value: '' }],
      buildingId: [{ value: '' }]
    });
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isChartsLoading$.subscribe(x => this.isChartsLoading = x));
    this.start = this.moment(new Date()).format('YYYY-MM-DDTHH:mm:ss');
    this.end = this.moment(new Date()).add(1, 'month').format('YYYY-MM-DDTHH:mm:ss');
    this.bll.storage.getReportsWeekdays().then((weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays
      }
    }))
    this.bll.getSensorAssets(this.form).then(() => {
      this.bll.storage.getReportsData().then((data: any) => {
        if (data?.location) {
          const location = this.bll.assets.locations.find(x => x.locationId == data.location.locationId);
          if (location) {
            this.form.controls['locationId'].setValue(location.locationId);
            this.bll.onLocationChanged({ detail: { value: location.locationId } });
            if (data.building) {
              const building = this.bll.assets.buildings.find(x => x.buildingId == data.building.buildingId);
              if (building) {
                this.form.controls['buildingId'].setValue(building.buildingId);
                this.bll.onBuildingsChanged({ detail: { value: building.buildingId } });
              }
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
        this.dataSource.paginator = this.paginator;
        this.showTable = true;
      }
    }));
  }

  exportExcel(): void {
    const dataToExport = this.dataSource._orderData(this.dataSource.data)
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

  sortData(_sort: Sort) {
    this.dataSource.sort = this.sort;
  }

  private subscribeData(): void {
    this.createAreaOccupancyChart();
    this.getAreaOccupancyData();
  }

  async downloadAsPdf() {
    const pdf = new jsPDF('p', 'cm');
    const pageWidth = pdf.internal.pageSize.width;
    const dataUrl1 = await htmlToImage.toPng(document.getElementById('dataToExport'), { quality: 1, height: document.getElementById('dataToExport').offsetWidth, width: document.getElementById('dataToExport').offsetWidth });
    pdf.text('Area Occupancy', (pageWidth / 2) - 2, 1, null, { fontSize: 16, bold: true });
    pdf.addImage(dataUrl1, 'PNG', 0, 2, pageWidth, pageWidth);
    pdf.save('AreaOccupancy.pdf')
  }

  mouseleave(index: number): void {
    switch (index) {
      case 0: this.tooltip_Occupancy = 0; break;
    }
  }

  mouseover(index: number): void {
    switch (index) {
      case 0: this.tooltip_Occupancy = 1; break;
    }
  }

}
