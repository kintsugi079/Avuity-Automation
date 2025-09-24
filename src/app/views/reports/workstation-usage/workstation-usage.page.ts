import { Component, OnInit, ViewChild } from '@angular/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { Router } from '@angular/router';
import * as htmlToImage from 'html-to-image';
import jsPDF from 'jspdf';
import { fromEvent } from 'rxjs';
import { Position } from '../../../commons/position';
import { HeatMapService } from '../../../services/heat-map/heatmap.service';
import { NumberParamValue } from '../../../services/system/system.service';
import { download, exportAs, ExportColumn } from '../../../utils/export';
import { baseUrl } from '../../../utils/utils';
import { BaseReport } from '../base.report';
import { WorkstationUsageBll } from './workstation-usage.bll';

@Component({
  standalone: false,
  selector: 'app-workstation-usage',
  templateUrl: './workstation-usage.page.html',
  styleUrls: ['./workstation-usage.page.scss'],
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
    'peak'
  ];

  tooltipSection1: number = 0; // 0/1

  isDownloadingPdf: boolean;

  isResponseLoading: boolean;

  private isLoading: boolean;

  private get isDownloadingAny(): boolean {
    return [0, 1, 2, 3].some(i => this.isDownloading(i));
  }

  get isWksuLoading(): boolean {
    return this.bll.isWksuLoading;
  }

  get isOperationRunning(): boolean {
    return this.isLoading || this.isResponseLoading || this.isWksuLoading
      || this.isDownloadingAny || this.isDownloadingPdf;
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

  constructor(public bll: WorkstationUsageBll, private router: Router) {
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

  exportXlsx(table: string): void {
    try {
      const floorsTable: boolean = table == 'floors';
      const dpType = floorsTable ? this.bll.dpType1 : this.bll.dpType2;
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
          { name: 'Single Day Peak', key: 'singleDayPeak' }
      ];
      const fileName = `Workstation-Usage-by-${table.titlecase()}`;
      const data = this.bll[`wksBy${table.titlecase()}`];
      exportAs('xlsx', data, columns, fileName);
    } catch (err: any) {
      console.error(err.message);
    }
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
    const url = this.router.serializeUrl(this.router.createUrlTree(['/heat-map'], { queryParams }));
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