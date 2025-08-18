import { Component, OnInit } from '@angular/core';
import { baseUrl } from '../../../utils/utils';
import { BaseReport } from '../base.report';
import { RealTimeDashboardV2Bll } from './real-time-dashboard-v2.bll';
import { CommonModule } from '@angular/common';

@Component({
  standalone: false,
  selector: 'app-real-time-dashboard-v2',
  templateUrl: './real-time-dashboard-v2.page.html',
  styleUrls: ['./real-time-dashboard-v2.page.scss'],
  providers: [RealTimeDashboardV2Bll]
})
export class RealTimeDashboardV2Page extends BaseReport implements OnInit {

  tooltip: number = 0

  dataLoaded = false;

  private refreshData: any;

  get baseUrl(): string {
    return baseUrl;
  }

  constructor(public bll: RealTimeDashboardV2Bll) {
    super(bll);
  }

  async ngOnInit(): Promise<void> {
    this.bll.getWorkstationTypes().then((wkstnNames: any) => {

      this.bll.wkstnNames = wkstnNames;

      this.bll.getAreaTypes().then(async (res: any) => {
        this.bll.wkstnAreaTypeIds = [];
        res.data.forEach(item => {
          if (this.bll.wkstnNames.includes(item.AreaTypeName)) {
            this.bll.wkstnAreaTypeIds.push(item.AreaTypeId);
          }
        });
        await this.bll.getRealTimeData();
        this.bll.getAreaCategories();
      });

    });

    this.setupForAutoRefresh();

  }

  loadTableData(node: any): void {
    if (node.level == 3) { return; }
    this.bll.tableData = [...this.bll.loadTableData(this.bll.tableData, node)];
  }

  onAreaCategoryChanged(_event: any): void {
    if (this.dataLoaded) {
      this.bll.getRealTimeData();
    }
    this.dataLoaded = true;

  }

  private setupForAutoRefresh(): void {
    this.refreshData = setInterval(() => {
      if (this.isDestroyed) {
        return;
      }
      const minute = new Date().getMinutes();
      if (minute == 5 || minute == 35) {
        this.bll.getRealTimeData();
      }
    }, 1000 * 60);
  }

  mouseleave(): void {
    this.tooltip = 0
  }

  mouseover(): void {
    this.tooltip = 1
  }

  protected onDestroy(): void {
    if (this.refreshData) {
      clearInterval(this.refreshData);
    }
    super.onDestroy();
  }

}
