import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { baseUrl } from '../../../utils/utils';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { BaseReport } from '../base.report';
import { RealTimeDashboardV2Bll } from './real-time-dashboard-v2.bll';

@Component({
  standalone: true,
  selector: 'app-real-time-dashboard-v2',
  templateUrl: './real-time-dashboard-v2.page.html',
  styleUrls: ['./real-time-dashboard-v2.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatDividerModule,
    MatIconModule,
    MatTableModule,
    MultiSelectComponent
  ],
  providers: [RealTimeDashboardV2Bll]
})
export class RealTimeDashboardV2Page extends BaseReport implements OnInit {

  tooltip: number = 0;

  dataLoaded: boolean = false;

  private refreshData: any;

  get baseUrl(): string {
    return baseUrl;
  }

  constructor(public bll: RealTimeDashboardV2Bll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.system.params$.subscribe((loaded: boolean) => {
      if (loaded) {
        this.bll.loadAreaTypes();
      }
    }), 'paramsSub');
    this.setupForAutoRefresh();
  }

  loadTableData(node: any): void {
    if (node.level == 3) {
      return;
    }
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
    this.tooltip = 0;
  }

  mouseover(): void {
    this.tooltip = 1;
  }

  protected onDestroy(): void {
    if (this.refreshData) {
      clearInterval(this.refreshData);
    }
    super.onDestroy();
  }

}
