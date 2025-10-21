import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { fullTimeValues } from '../../../commons/time-picker';
import { BarChartComponent } from '../../../views/shared/charts/bar-chart/bar-chart.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { BaseReport } from '../base.report';
import { ExecutiveDashboardBll } from './executive-dashboard.bll';

@Component({
  standalone: true,
  selector: 'app-executive-dashboard',
  templateUrl: './executive-dashboard.page.html',
  styleUrls: ['./executive-dashboard.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatSelectModule,
    BarChartComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    MatDateRangeModule
  ],
  providers: [ExecutiveDashboardBll]
})
export class ExecutiveDashboardPage extends BaseReport implements OnInit {

  showChart: boolean;

  tooltipChart1: number = 0; // 0/1

  tooltipChart2: number = 0; // 0/1

  isLoading: boolean;

  isResponseLoading: boolean;

  get isOperationRunning(): boolean {
    return this.isLoading || this.isResponseLoading;
  }

  get canSearch(): boolean {
    return !this.isOperationRunning && this.bll.canSearch;
  }

  constructor(public bll: ExecutiveDashboardBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isResponseLoading$.subscribe(x => this.isResponseLoading = x));
    this.bll.storage.getReportsWeekdays().then(weekdays => {
      if (weekdays) {
        this.bll.weekdays = weekdays;
      }
    });
    this.bll.loadSensorAssets();
  }

  initTimeValues(): void {
    this.timeValues = [...fullTimeValues];
  }

  // mouse over event
  manageTooltip(event: string, section: string): void {
    if (event === 'hoverOn') {
      if (section === 'chart-1') {
        this.tooltipChart1 = 1;
      }
      else if (section === 'chart-2') {
        this.tooltipChart2 = 1;
      }
    }
    else if (event === 'hoverOut') {
      if (section === 'chart-1') {
        this.tooltipChart1 = 0;
      }
      else if (section === 'chart-2') {
        this.tooltipChart2 = 0;
      }
    }
  }

  // datepicker
  choosedDate(event: any): void {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD');
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD');
    }
  }

  onSearch(): void {
    this.showChart = true;
    this.bll.onSearch();
  }
}
