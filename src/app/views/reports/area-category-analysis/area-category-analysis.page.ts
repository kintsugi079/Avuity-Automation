import { animate, state, style, transition, trigger } from '@angular/animations';
import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatRippleModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { PageEvent } from '@angular/material/paginator';
import { MatSort, MatSortModule, Sort } from '@angular/material/sort';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule, NavController } from '@ionic/angular';
import * as htmlToImage from 'html-to-image';
import { Weekday } from '../../../commons/days';
import { DirectivesModule } from '../../../directives/directives.module';
import { ChartService } from '../../../services/chart/chart.service';
import { RangeParamValue } from '../../../services/system/system.service';
import { ExportColumn, download, exportAs } from '../../../utils/export';
import { baseUrl } from '../../../utils/utils';
import { BarChartComponent } from '../../../views/shared/charts/bar-chart/bar-chart.component';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatDateRangeModule } from '../../../views/shared/fields/material/date-range/date-range.module';
import { MatTimeRangeComponent } from '../../../views/shared/fields/material/time-range/time-range.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { WeekdaysComponent } from '../../../views/shared/fields/weekdays/weekdays.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { BaseReport } from '../base.report';
import { AreaCategoryAnalysisBll } from './area-category-analysis.bll';
import {
  AreaCategory,
  AreaCategoryUtilizationVM,
  AreaType,
  AreaTypeUtilizationVM,
  AreaUtilizationVM
} from './area-category-analysis.model';

@Component({
  standalone: true,
  selector: 'app-area-category-analysis',
  templateUrl: './area-category-analysis.page.html',
  styleUrls: ['./area-category-analysis.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatCheckboxModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatRippleModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    MatTimeRangeComponent,
    MatDateRangeModule,
    WeekdaysComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    NoDataFoundComponent,
    DirectivesModule,
    BarChartComponent,
    PagerComponent
  ],
  providers: [ChartService, AreaCategoryAnalysisBll],
  animations: [
    trigger('detailExpand', [
      state('collapsed', style({ height: '0px', minHeight: '0' })),
      state('expanded', style({ height: '*' })),
      transition('expanded <=> collapsed', animate('300ms cubic-bezier(0.4, 0.0, 0.2, 1)')),
    ])
  ]
})
export class AreaCategoryAnalysisPage extends BaseReport implements OnInit {

  @ViewChild(MatSort) sortAreas?: MatSort;

  @ViewChild(PagerComponent) pagerAreas?: PagerComponent;

  tooltipSection1: number = 0; // 0/1

  tooltipSection2: number = 0; // 0/1

  tooltipSection3: number = 0; // 0/1

  tooltipSection4: number = 0; // 0/1

  readonly displayedColumns: string[] = [
    'areaCategory',
    'totalAreas',
    'areaUsed',
    'avgPeople',
    'avgCapacity',
    'areasUtilized'
  ];

  readonly displayedColumnsForCategory: string[] = [
    'expand',
    'category',
    'star'
  ];

  readonly displayedColumnsForArea: string[] = [
    'areaName',
    'amenities',
    'capacity',
    'avgPeople',
    'peakPeople',
    'avgOccupancy',
    'avgHrsUsed',
    'hrsWith1Occupant',
    'totalHrsUsed',
    'avgTemp'
  ];

  private readonly exportColumnsForArea: ExportColumn[] = [
    { name: 'Area Name', key: 'areaName' },
    { name: 'Amenities', key: 'amenities' },
    { name: 'Capacity', key: 'capacity' },
    { name: 'Avg. People', key: 'avgPeople' },
    { name: 'Peak People', key: 'peakPeople' },
    { name: 'Avg. Occupancy', key: 'avgOccupancy' },
    { name: 'Avg. Hours Used', key: 'avgHrsUsed' },
    { name: 'Hours with 1 Occupant', key: 'hrsWith1Occupant' },
    { name: 'Total Hours Used', key: 'totalHrsUsed' },
    { name: 'Avg. Temp', key: 'avgTemp' }
  ];

  typeSelection: { period: string, areaType: AreaTypeUtilizationVM };

  popularTimes: any; // for selected day

  areaDataSource: MatTableDataSource<AreaUtilizationVM>;

  pageSize: number = 10; // default 10

  pageIndex: number = 0; // 0-based, default 0

  isLoading: boolean;

  isAreasLoading: boolean;

  private isResponse1Loading: boolean;

  private isResponse2Loading: boolean;

  private isDownloadingCategories: boolean;

  private isDownloadingTypes: boolean;

  isDownloadingChart: boolean;

  private get isDownLoading(): boolean {
    return this.isDownloadingCategories || this.isDownloadingTypes || this.isDownloadingChart
  }

  get isResponseLoading(): boolean {
    return this.isResponse1Loading || this.isResponse2Loading || this.isAreasLoading;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.isResponseLoading || this.isDownLoading;
  }

  get canSearch(): boolean {
    return !this.isOperationRunning && this.bll.canSearch;
  }

  get params(): { [key: string]: any } | undefined {
    return this.bll.params;
  }

  get enableComparison(): boolean {
    return this.params?.enableComparison;
  }

  get days(): Weekday[] | undefined {
    return this.bll.days;
  }

  get showData(): boolean {
    return this.params && !!Object.keys(this.params).length;
  }

  get legends(): RangeParamValue[] {
    return this.bll.colorLegends;
  }

  get areaUtilization(): AreaUtilizationVM[] {
    return this.areaDataSource?.data;
  }

  get areaCount(): number {
    return this.areaUtilization?.length || 0;
  }

  get mostUtilizedArea(): AreaUtilizationVM {
    return this.bll.mostUtilizedArea;
  }

  get mostUtilizedAreaName(): string {
    return this.mostUtilizedArea?.areaName || '';
  }

  get areaTypeName(): string {
    return this.typeSelection?.areaType?.areaTypeName;
  }

  get periodOfAreaType(): string {
    return this.typeSelection?.period;
  }

  constructor(
    protected chart: ChartService,
    public bll: AreaCategoryAnalysisBll,
    private nav: NavController
  ) {
    super(bll, chart);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.areaUtilization$.subscribe(x => this.updateTable(x)));
    this.addSubscription(this.bll.popularTimes$.subscribe(x => this.popularTimes = x));
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isResponse1Loading$.subscribe(x => this.isResponse1Loading = x));
    this.addSubscription(this.bll.isResponse2Loading$.subscribe(x => this.isResponse2Loading = x));
    this.addSubscription(this.bll.isAreasLoading$.subscribe(x => this.isAreasLoading = x));
    this.bll.storage.getReportsWeekdays().then(weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays;
      }
    });
    this.bll.loadSensorAssets();
  }

  getCategory(key: string): AreaCategoryUtilizationVM[] {
    return this.bll.utilization.category[key];
  }

  getRowTitle(row: AreaCategory): string {
    const name = row.categoryName || '';
    const count = row.areaTypes?.length || 0;
    return `${name} (${count} ${count == 1 ? 'Area Type' : 'Area Types'})`;
  }

  responseLoading(key: string): boolean {
    return key == 'range1' ? this.isResponse1Loading : this.isResponse2Loading;
  }

  getPeriod(key: string): string {
    return key == 'range1' ? this.params?.period1 : this.params?.period2;
  }

  getRowDetail(row: AreaCategory, key: string): AreaTypeUtilizationVM[] {
    return this.bll.utilization.type[key][row.AreaCategoryId];
  }

  getRowId(row: AreaCategory, key?: string): string {
    return `area-types-utilization-${key || 'key'}-${row.AreaCategoryId}`;
  }

  getTableId(key: string): string {
    return `utilization-${key}`;
  }

  expandRow(row: AreaCategory, event?: any): void {
    this.stopEvent(event);
    row.expanded = !row.expanded;
    if (!row.expanded) {
      return;
    }
    const detail = this.getRowDetail(row, 'range1');
    const canLoad = !detail || detail[0]?.skeleton;
    if (canLoad) {
      this.bll.loadAreaTypes(row);
    }
  }

  onSearch(): void {
    this.pageSize = 10;
    this.pageIndex = 0;
    delete this.popularTimes;
    delete this.typeSelection;
    this.bll.onSearch();
    // Expand first row by default
    this.expandFirstRow();
  }

  private expandFirstRow(): void {
    const categories = this.bll.categories;
    if (categories?.length) {
      categories.forEach(x => x.expanded = false);
      const category = categories[0];
      category.expanded = true;
      this.bll.loadAreaTypes(category);
    }
  }

  onAreaTypeClicked(areaType: AreaTypeUtilizationVM, period: string): void {
    if (!areaType.selected) {
      this.pageSize = 10;
      this.pageIndex = 0;

      this.bll.selectPopularDay();

      if (this.typeSelection) {
        this.typeSelection.areaType.selected = false;
      }
      this.typeSelection = { period, areaType };
      this.typeSelection.areaType.selected = true;

      const dto: AreaType = {
        AreaTypeId: areaType.AreaTypeId,
        AreaTypeName: areaType.areaTypeName,
        AreaCategoryId: areaType.AreaCategoryId
      };
      this.bll.loadAreaAnalysisData(dto);
    }
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed) {
        return;
      }
      const chart = document.getElementById('areaSection');
      chart && chart.scrollIntoView({ behavior: 'smooth' });
    });
  }

  exportAreaCategories(): void {
    if (this.isDownloadingCategories) {
      return;
    }
    this.isDownloadingCategories = true;

    // Inside timeout to release the button click event
    const to = setTimeout(async () => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const title = 'Area Category Utilization.png';
        const el = document.getElementById('utilization');
        const url = await htmlToImage.toBlob(el, {
          quality: 0.95,
          width: el.offsetWidth,
          height: el.offsetHeight + 50,
          backgroundColor: 'white'
        });
        download(url, title);
      } catch (err: any) {
        console.error(err);
      } finally {
        this.isDownloadingCategories = false;
        clearTimeout(to);
      }
    });
  }

  exportAreaTypes(row: AreaCategory): void {
    if (this.isDownloadingTypes) {
      return;
    }
    this.isDownloadingTypes = true;

    // Inside timeout to release the button click event
    const to = setTimeout(async () => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const title = `Area Type by Category (${row.categoryName}).png`;
        const el = document.getElementById(this.getRowId(row));
        const url = await htmlToImage.toBlob(el, {
          quality: 0.95,
          width: el.offsetWidth,
          height: el.offsetHeight,
          backgroundColor: 'white'
        });
        download(url, title);
      } catch (err: any) {
        console.error(err.message);
      } finally {
        this.isDownloadingTypes = false;
        clearTimeout(to);
      }
    });
  }

  exportPopularTimesChart(): void {
    if (this.isDownloadingChart) {
      return;
    }
    this.isDownloadingChart = true;

    // Inside timeout to release the button click event
    const to = setTimeout(async () => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const el = document.getElementById('popularTimesChart');
        const title = `${this.areaTypeName} (${this.periodOfAreaType}).png`;
        const url = await htmlToImage.toBlob(el, {
          quality: 0.95,
          width: el.offsetWidth,
          height: el.offsetHeight + 20,
          backgroundColor: 'white'
        });
        download(url, title);
      } catch (err: any) {
        console.error(err.message);
      } finally {
        this.isDownloadingChart = false;
        clearTimeout(to);
      }
    });
  }

  exportAreas(): void {
    try {
      const columns = this.exportColumnsForArea;
      const column = columns.find(x => x.key == 'avgTemp');
      column.name = `Avg. Temp (${this.bll.tempUnit})`;
      exportAs('xlsx', this.areaUtilization, columns, 'Area-Utilization');
    } catch (err: any) {
      console.error(err.message);
    }
  }

  handlePageEvent(e: PageEvent): void {
    this.pageSize = e.pageSize;
    this.pageIndex = e.pageIndex;
  }

  private updateTable(data: AreaUtilizationVM[]): void {
    this.areaDataSource = new MatTableDataSource(data);
    if (this.sortAreas) {
      this.areaDataSource.sort = this.sortAreas;
    }
    if (this.pagerAreas) {
      this.areaDataSource.paginator = this.pagerAreas.paginator;
    }
  }

  onSortChange(sort: Sort): void {
    if (!this.areaDataSource) {
      return;
    }
    let column = sort.active;
    let direction = sort.direction;
    if (!direction) {
      column = 'position';
    } else if (column == 'totalHrsUsed') {
      column = 'position';
      direction = direction == 'desc' ? 'asc' : 'desc';
    }
    this.areaDataSource.data = this.areaDataSource.data.sort((a: any, b: any) => {
      if (column == 'areaName' || column == 'amenities' && direction) {
        const x: string = a[column] || '';
        const y: string = b[column] || '';
        return direction == 'desc' ? y.localeCompare(x) : x.localeCompare(y);
      } else {
        const x = a[column] || '';
        const y = b[column] || '';
        return direction == 'desc' ? y - x : x - y;
      }
    });
  }

  // mouse over event
  manageTooltip(event: string, section: string): void {
    const value = event == 'hoverOn' ? 1 : 0;
    if (section === 'section-1') {
      this.tooltipSection1 = value;
    }
    else if (section === 'section-2') {
      this.tooltipSection2 = value;
    }
    else if (section === 'section-3') {
      this.tooltipSection3 = value;
    }
    else if (section === 'section-4') {
      this.tooltipSection4 = value;
    }
  }

  getPageLink(): string {
    return `${baseUrl}/area-category-analysis-legacy`;
  }

  openLegacyVersion(): void {
    this.nav.navigateForward('area-category-analysis-legacy');
  }

}