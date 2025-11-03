import { Component, OnInit, ViewChild } from '@angular/core';
import { MatMenuTrigger } from '@angular/material/menu';
import * as htmlToImage from 'html-to-image';
import jsPDF from 'jspdf';
import { fromEvent } from 'rxjs';
import * as XLSX from 'xlsx';
import { Position } from '../../../commons/position';
import { HeatMapService } from '../../../services/heat-map/heatmap.service';
import { NumberParamValue } from '../../../services/system/system.service';
import { download, ExportColumn } from '../../../utils/export';
import { baseUrl } from '../../../utils/utils';
import { BaseReport } from '../base.report';
import { WorkstationUsageBll } from './workstation-usage.bll';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatRippleModule } from '@angular/material/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTableModule } from '@angular/material/table';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../directives/directives.module';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatDateRangeModule } from '../../../views/shared/fields/material/date-range/date-range.module';
import { MatMixMultiSelectComponent } from '../../../views/shared/fields/material/mix-multi-select/mix-multi-select.component';
import { MatSingleSelectComponent } from '../../../views/shared/fields/material/single-select/single-select.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { WeekdaysComponent } from '../../../views/shared/fields/weekdays/weekdays.component';

@Component({
  standalone: true,
  selector: 'app-workstation-usage',
  templateUrl: './workstation-usage.page.html',
  styleUrls: ['./workstation-usage.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MatRippleModule,
    MatTableModule,
    MatTabsModule,
    MatTooltipModule,
    MatDateRangeModule,
    SingleSelectComponent,
    MultiSelectComponent,
    WeekdaysComponent,
    MatSingleSelectComponent,
    MatMixMultiSelectComponent,
    NoDataFoundComponent,
    DirectivesModule
  ],
  providers: [HeatMapService, WorkstationUsageBll]
})
export class WorkstationUsagePage extends BaseReport implements OnInit {

  @ViewChild(MatMenuTrigger, { static: true }) contextMenu!: MatMenuTrigger;

  contextMenuPosition: Position = { x: '0px', y: '0px' };

  readonly floorDisplayedColumns: string[] = [
    'floor',
    'total',
    'avgPerDay',
    'usage',
    'notUsed',
    'peak'
  ];

  readonly neighborhoodDisplayedColumns: string[] = [
    'neighborhood',
    'total',
    'avgPerDay',
    'usage',
    'notUsed',
    'peak',
    'headcount'
  ];

  tooltipSection1: number = 0; // 0/1

  isDownloadingPdf: boolean;

  isResponseLoading: boolean;

  isExportingXlsx: boolean = false; // Add export loading state

  private isLoading: boolean;

  private get isDownloadingAny(): boolean {
    return [0, 1, 2, 3].some(i => this.isDownloading(i));
  }

  get isWksuLoading(): boolean {
    return this.bll.isWksuLoading;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.isResponseLoading || this.isWksuLoading
      || this.isDownloadingAny || this.isDownloadingPdf || this.isExportingXlsx;
  }

  get canSearch(): boolean {
    return !this.isOperationRunning && this.bll.canSearch;
  }

  get fullscreen(): boolean {
    return this.bll.fullscreen;
  }

  get legends(): NumberParamValue[] {
    return this.bll.colorLegends;
  }

  get menuData(): any | null {
    return this.contextMenu?.menuData;
  }

  get buildings(): any {
    return this.bll.params.buildings;
  }

  get selectedIndex(): number {
    return this.bll.selectedIndex;
  }

  set selectedIndex(index: number) {
    this.bll.selectedIndex = index;
  }

  // Excel sheet names have a 31 character limit
  private readonly MAX_SHEET_NAME_LENGTH = 31;

  constructor(public bll: WorkstationUsageBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addFullscreenEventListener();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isResponseLoading$.subscribe(x => this.isResponseLoading = x));
    this.bll.loadSensorAssets();
    this.bll.storage.getReportsWeekdays().then(weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays;
      }
    });
  }

  private addFullscreenEventListener(): void {
    this.addSubscription(fromEvent(document, 'fullscreenchange', { capture: false })
      .subscribe((_event: any) => {
        if (this.isDestroyed) {
          return;
        }
        const docWithBrowsersExitFunctions = document as Document & {
          webkitIsFullScreen: boolean;
          mozFullScreen: boolean;
          msFullscreenElement: boolean;
        };
        if (!document.fullscreenElement && !docWithBrowsersExitFunctions.webkitIsFullScreen && !docWithBrowsersExitFunctions.mozFullScreen && !docWithBrowsersExitFunctions.msFullscreenElement) {
          this.bll.setFullscreen(false);
        }
      }));
  }

  onSearch(): void {
    this.bll.onSearch();
  }

  toggleFullscreen(i: number): void {
    const id = this.containerId(i);
    const div = document.getElementById(id);
    if (this.fullscreen) {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      this.bll.setFullscreen(false);
    } else {
      this.bll.setFullscreen(true);
      if (div.requestFullscreen) {
        div.requestFullscreen();
      }
      div.style.display = 'block';
    }
  }

  getPlanName(i: number): string {
    return this.bll.params?.plans[i]?.name;
  }

  containerId(i: number): string {
    return `container-${i}`;
  }

  tableId(i: number): string {
    return `table-${i}`;
  }

  isDownloading(i: number): boolean {
    return this[`isDownloading${i}`];
  }

  export(i: number): void {
    if (this.isDownloading(i)) {
      return;
    }
    const key = `isDownloading${i}`;
    this[key] = true;

    // Inside timeout to release the button click event
    const to = setTimeout(async () => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const plan = this.getPlanName(i);
        const id = this.containerId(i);
        const el = document.getElementById(id);
        const title = `${plan}.png`;
        const url = await htmlToImage.toBlob(el, {
          quality: 0.95,
          width: el.offsetWidth,
          height: el.offsetHeight + 20,
          backgroundColor: 'white'
        });
        download(url, title);
        const message = `Floor plan for ${plan} is downloaded succesfully`;
        this.bll.toast.showSnackbar({ message, panelClass: 'success' });
      } catch (err: any) {
        console.error(err.message);
      } finally {
        this[key] = false;
        clearTimeout(to);
      }
    });
  }

  // mouse over event
  manageTooltip(event: string, section: string): void {
    const value = event == 'hoverOn' ? 1 : 0;
    if (section === 'section-1') {
      this.tooltipSection1 = value;
    }
  }

  async exportXlsx(table: string): Promise<void> {
    if (this.isExportingXlsx) {
      return;
    }
    this.isExportingXlsx = true;

    try {
      const floorsTable: boolean = table == 'floors';
      const dpType = floorsTable ? this.bll.dpType1 : this.bll.dpType2;

      // Get the current building from params
      const building = this.bll.params?.building;
      if (!building) {
        this.bll.toast.showSnackbar({ message: 'No building selected' });
        this.isExportingXlsx = false;
        return;
      }


      // Wait for the data to be loaded and then export
      const subscription = this.bll.isExporting$.subscribe({
        next: (isExporting: boolean) => {
          if (!isExporting) {
            // Data has been loaded, now export
            subscription.unsubscribe();
            this.performExport(table, floorsTable, dpType);
            this.isExportingXlsx = false;
          }
        },
        error: (error: any) => {
          console.error('Error loading data for export:', error);
          this.bll.toast.showSnackbar({ message: 'Error loading data for export' });
          subscription.unsubscribe();
          this.isExportingXlsx = false;
        }
      });


      // Reuse the existing loadWorkStationUsage method to get fresh data
      this.bll.loadWorkStationUsage(building, true);

    } catch (err: any) {
      console.error(err.message);
      this.bll.toast.showSnackbar({ message: 'Error starting export' });
      this.isExportingXlsx = false;
    }
  }

  private performExport(table: string, floorsTable: boolean, dpType: string): void {
    try {
      // Create the main data sheet
      const columns: ExportColumn[] = [
        floorsTable ?
          { name: 'Floor', key: 'floor' } :
          { name: 'Neighborhood', key: 'neighborhood' },
        { name: 'Total Workstations', key: 'ttlWrkstns' },
        { name: 'Avg. Workstations Used Per Day', key: 'avgWrkstnsUsedPerDay' },
        { name: '% Used', key: 'usage' },
        { name: 'Not Used', key: 'notUsed' },
        dpType == 'percent' ?
          { name: 'Single Day Peak (%)', key: 'singleDayPeakInPercent' } :
          { name: 'Single Day Peak', key: 'singleDayPeak' },
        { name: 'Peak Date', key: 'peakDate' },
        ...(floorsTable ? [] : [{ name: 'Headcount', key: 'headCount' }])
      ];

      const fileName = `Workstation-Usage-by-${table.titlecase()}`;

      // Use the data that was just loaded by loadWorkStationUsage
      let data: any[] = [];
      let dailyData: any[] = [];

      if (floorsTable) {
        data = this.bll.wksByFloors || [];
        dailyData = this.bll.dailyUsageByFloors || [];
      } else {
        data = this.bll.wksByNeighborhoods || [];
        dailyData = this.bll.dailyUsageByNeighborhoods || [];
      }

      const tabs = [{ name: 'Summary', data, columns }];

      // Add daily usage sheets
      if (floorsTable) {
        this.bll.floorOptions.forEach(floor => {
          const floorDailyData = this.createDailyWorkstationData(
            dailyData.filter((i: any) => i.FloorId == floor.value)
          );
          tabs.push({
            name: `${floor.name}`,
            data: floorDailyData,
            columns: [
              { name: 'Date', key: 'date' },
              { name: '# of Workstations Used', key: 'workstationsUsed' }
            ]
          });
        });
      } else {
        this.bll.allNeighborhoods.forEach(neighborhood => {
          const neighborhoodDailyData = this.createDailyWorkstationData(
            dailyData.filter((i: any) => i.NeighborhoodId == neighborhood.NeighborhoodId)
          );
          tabs.push({
            name: `${neighborhood.name}`,
            data: neighborhoodDailyData,
            columns: [
              { name: 'Date', key: 'date' },
              { name: '# of Workstations Used', key: 'workstationsUsed' }
            ]
          });
        });
      }

      // Create workbook with multiple sheets
      const workbook = this.createWorkbookWithMultipleSheets(tabs);

      XLSX.writeFile(workbook, `${fileName}.xlsx`);

      this.isExportingXlsx = false;

    } catch (err: any) {
      console.error('Error processing export data:', err.message);
      this.bll.toast.showSnackbar({ message: 'Error processing export data' });
      this.isExportingXlsx = false;
    }
  }

  private createDailyWorkstationData(data: any[]): any[] {
    const dailyData: any[] = [];

    if (!data || !data.length) {
      return dailyData;
    }

    // Get date range from the BLL
    const startDate = this.bll.dateRange?.from;
    const endDate = this.bll.dateRange?.to;

    if (!startDate || !endDate) {
      return dailyData;
    }

    // Create date range
    const start = this.moment(startDate);
    const end = this.moment(endDate);
    const current = start.clone();

    // Generate daily data (only selected weekdays)
    while (current.isSameOrBefore(end)) {
      // Check if current day is in the selected weekdays
      // Map Monday=0, Tuesday=1, Wednesday=2, Thursday=3, Friday=4, Saturday=5, Sunday=6
      const momentDay = current.day();
      const currentDay = momentDay === 0 ? '6' : (momentDay - 1).toString();
      if (this.bll.weekdays.includes(currentDay)) {
        const dateStr = current.format('YYYY-MM-DD');

        const currData = data.find((item: any) => item.date === dateStr);

        dailyData.push({
          date: dateStr,
          workstationsUsed: currData ? currData.wkstnUsed : 0
        });
      }

      current.add(1, 'day');
    }

    return dailyData;
  }

  private truncateSheetName(name: string): string {
    if (name.length <= this.MAX_SHEET_NAME_LENGTH) {
      return name;
    }

    // Truncate to 28 characters and add "..." to indicate truncation
    return name.substring(0, 28) + '...';
  }

  private sanitizeSheetName(name: string): string {
    // Remove invalid characters for Excel sheet names: : \ / ? * [ ]
    let sanitized = name.replace(/[:\\\/\?\*\[\]]/g, '-');
    // Trim whitespace
    sanitized = sanitized.trim();
    // Excel does not allow sheet names to start or end with '
    if (sanitized.startsWith("'")) sanitized = sanitized.substring(1);
    if (sanitized.endsWith("'")) sanitized = sanitized.substring(0, sanitized.length - 1);
    // Fallback if empty after sanitization
    if (!sanitized) sanitized = 'Sheet';
    return sanitized;
  }

  private createWorkbookWithMultipleSheets(sheets: Array<{ name: string, data: any[], columns: ExportColumn[] }>): any {
    const workbook = XLSX.utils.book_new();

    sheets.forEach(sheet => {
      if (sheet.data && sheet.data.length) {
        const keys = sheet.columns.map((col: any) => col.key);
        const selectiveData = sheet.data.map((obj: any) => {
          const result: any = {};
          keys.forEach(key => {
            result[key] = obj[key];
          });
          return result;
        });

        const worksheet = XLSX.utils.json_to_sheet(selectiveData);
        const names = sheet.columns.map((col: any) => col.name);
        XLSX.utils.sheet_add_aoa(worksheet, [names]);

        // Set column widths
        const wscols = sheet.columns.map(() => ({ wch: 20 }));
        worksheet['!cols'] = wscols;

        // Sanitize and truncate sheet name to Excel's rules
        const safeName = this.sanitizeSheetName(sheet.name);
        const truncatedSheetName = this.truncateSheetName(safeName);
        XLSX.utils.book_append_sheet(workbook, worksheet, truncatedSheetName);
      }
    });

    return workbook;
  }

  exportToPdf(table: string): void {
    if (this.isDownloadingPdf) {
      return;
    }
    this.isDownloadingPdf = true;

    // Inside timeout to release the button click event
    const to = setTimeout(async () => {
      if (this.isDestroyed) {
        return;
      }
      try {
        const tableName = `${table}Table`;
        const fileName = `Workstation-Usage-by-${table.titlecase()}`;
        const section = document.getElementById(tableName);
        const sectionSize = section.offsetWidth;
        const dataUrl = await htmlToImage.toPng(section, { quality: 1, width: sectionSize, height: sectionSize });
        const pdf = new jsPDF('p', 'px', 'a4');
        const pageWidth = pdf.internal.pageSize.width;
        pdf.addImage(dataUrl, 'PNG', 0, 0, pageWidth, pageWidth);
        pdf.save(`${fileName}.pdf`, { returnPromise: true })
          .catch((err: any) => {
            console.error(err.message);
          })
          .finally(() => this.isDownloadingPdf = false);
      } catch (err: any) {
        console.error(err.message);
      } finally {
        this.isDownloadingPdf = false;
        clearTimeout(to);
      }
    });
  }

  openContextMenu(event: MouseEvent, row: any): void {
    this.stopEvent(event);
    this.contextMenuPosition.x = (event.clientX - 250) + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = row;
    this.contextMenu.openMenu();
  }

  onContextMenuClose(): void {
    this.contextMenu.menuData = undefined;
  }

  closeMenu(): void {
    if (this.contextMenu.menuOpen) {
      this.contextMenu.closeMenu();
    }
  }

  async navigateToHeatMap(): Promise<void> {
    const data = this.menuData
    if (!data) {
      return;
    }
    this.closeMenu();
    const floorId = data.floorId;
    const neighborhoodId = data.neighborhoodId;
    const startDate = this.moment(data.peakDate).format('YYYY-MM-DD');
    const queryParams: any = {};
    if (neighborhoodId) {
      const floorIds = await this.bll.getFloors(neighborhoodId);
      queryParams.floorIds = floorIds.join();
      queryParams.neighborhoodId = neighborhoodId;
    } else {
      queryParams.floorId = floorId;
    }
    queryParams.startDate = startDate;
    const url = this.bll.router.serializeUrl(this.bll.router.createUrlTree(['/heat-map'], { queryParams }));
    window.open(`${baseUrl}${url}`, '_blank');
  }

  onTabChanged(event: any): void {
    if (this.isResponseLoading) {
      return;
    }
    const building = this.buildings[event.index];
    this.bll.loadWorkStationUsage(building.id);
  }

}