import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatSort, MatSortModule } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import { jsPDF } from 'jspdf';
import * as XLSX from 'xlsx';
import { ChartService } from '../../../services/chart/chart.service';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { BaseReport } from '../base.report';
import { AreaOccupancyFullBll } from './area-occupancy-full.bll';

@Component({
  standalone: true,
  selector: 'app-area-occupancy-full',
  templateUrl: './area-occupancy-full.page.html',
  styleUrls: ['./area-occupancy-full.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    SingleSelectComponent,
    MultiSelectComponent,
    PagerComponent,
    MatDateRangeModule
  ],
  providers: [ChartService, AreaOccupancyFullBll]
})
export class AreaOccupancyFullPage extends BaseReport implements OnInit {

  @ViewChild(PagerComponent) pager!: PagerComponent;

  @ViewChild(MatSort) sort!: MatSort;

  tooltip_Occupancy: number = 0;

  showAreaOccupancyChart: boolean;

  interval: string = '60m';

  readonly displayedColumns: string[] = [
    'StartTs',
    'EndTs',
    'LocationName',
    'BuildingName',
    'FloorName',
    'AreaName',
    'AreaType',
    'AreaCategory',
    'InCount',
    'OutCount',
    'Occupancy',
    'Capacity'
  ];

  dataSource: MatTableDataSource<any>;

  showTable: boolean;

  isLoading: boolean;

  isResponseLoading: boolean;

  downloading: boolean;

  get isOperationRunning(): boolean {
    return this.isLoading || this.isResponseLoading || this.downloading;
  }

  get canSearch(): boolean {
    return !this.isOperationRunning && this.bll.canSearch;
  }

  constructor(
    protected chart: ChartService,
    public bll: AreaOccupancyFullBll
  ) {
    super(bll, chart);
  }

  ngOnInit(): void {
    this.subscribeData();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isResponseLoading$.subscribe(x => this.isResponseLoading = x));
    this.bll.storage.getReportsWeekdays().then(((weekdays: string[]) => {
      if (weekdays) {
        this.bll.weekdays = weekdays;
      }
    }));
    this.bll.loadSensorAssets();
  }

  private subscribeData(): void {
    this.createAreaOccupancyChart();
    this.getAreaOccupancyData();
  }

  private createAreaOccupancyChart() {
    this.addSubscription(this.bll.occupancyChart$.subscribe((res: any) => {
      this.interval = res.interval;
      if (this.isDestroyed || !res) {
        return;
      }
      this.showAreaOccupancyChart = true;
      this.initChart('AreaOccupancyChart', res);
    }));
  }

  private getAreaOccupancyData(): void {
    this.addSubscription(this.bll.tableData$.subscribe((res: any) => {
      if (this.isDestroyed || !res) {
        return;
      }
      const data: any[] = res.sort((a: any, b: any) => {
        const aStart = new Date(a.StartTs);
        const bStart = new Date(b.StartTs);
        if (aStart < bStart) {
          return -1;
        } else if (aStart > bStart) {
          return 1;
        } else { // keyA == keyB
          const aArea = a.AreaName.toLowerCase();
          const bArea = b.AreaName.toLowerCase();
          if (aArea < bArea) {
            return -1;
          } else if (aArea > bArea) {
            return 1;
          }
        }
        return 0;
      });
      this.dataSource = new MatTableDataSource(data);
      this.dataSource.paginator = this.pager.paginator;
      this.dataSource.sort = this.sort;
      this.showTable = true;
    }));
  }

  exportExcel(): void {
    if (this.downloading) {
      return;
    }
    this.downloading = true;
    let occLabel = (this.interval == '1d' ? 'Peak Occupancy' : 'Occupancy');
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
        'In Count': obj.InCount,
        'Out Count': obj.OutCount,
        [occLabel]: obj.Occupancy,
        'Capacity': obj.Capacity,
      }));
    const workSheet = XLSX.utils.json_to_sheet(dataToExport, { header: [] });
    const workBook: XLSX.WorkBook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workBook, workSheet, 'SheetName');
    XLSX.writeFile(workBook, 'Area-Occupancy.xlsx');
    this.downloading = false;
  }

  exportAsPdf(): void {
    if (this.downloading) {
      return;
    }
    this.downloading = true;
    const to = setTimeout(async () => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const pdf = new jsPDF('l', 'cm');
        const pageWidth = pdf.internal.pageSize.width;
        const el = document.getElementById('dataToExport');
        const dataUrl1 = await htmlToImage.toPng(el, { quality: 1, height: el.offsetWidth, width: el.offsetWidth });
        pdf.text('Area Occupancy Full View', (pageWidth / 2) - 2.5, 1, null, { fontSize: 16, bold: true });
        pdf.addImage(dataUrl1, 'PNG', 0, 1, pageWidth, pageWidth - 2);
        pdf.save('AreaOccupancyFull.pdf');
      } catch (err: any) {
        console.error(err.message);
      } finally {
        this.downloading = false;
        clearTimeout(to);
      }
    });
  }

  // datepicker
  choosedDate(event: any): void {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD');
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD');
    }
  }

  mouseleave(index: number): void {
    switch (index) {
      case 0:
        this.tooltip_Occupancy = 0;
        break;
    }
  }

  mouseover(index: number): void {
    switch (index) {
      case 0:
        this.tooltip_Occupancy = 1;
        break;
    }
  }

}
