import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { ChartService } from '../../../services/chart/chart.service';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { BaseReport } from '../base.report';
import { RealTimeDashboardBll } from './real-time-dashboard.bll';

@Component({
  standalone: true,
  selector: 'app-real-time-dashboard',
  templateUrl: './real-time-dashboard.page.html',
  styleUrls: ['./real-time-dashboard.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    SingleSelectComponent
  ],
  providers: [ChartService, RealTimeDashboardBll]
})
export class RealTimeDashboardPage extends BaseReport implements OnInit {

  isLoading: boolean;

  showChart: boolean;

  tooltip_by_floor: number; // 0/1

  tooltip_sensor: number; // 0/1

  tooltip_booking: number; // 0/1

  constructor(
    protected chart: ChartService,
    public bll: RealTimeDashboardBll
  ) {
    super(bll, chart);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.getSensorAssets();
    this.subscribeData();
  }

  private subscribeData(): void {
    this.stackedBarChartReport();
    this.sensorDataChart();
    this.utilizationGaugeChart();
    this.bookingDataChart();
    this.bookingGaugeChart();
  }

  private stackedBarChartReport(): void {
    this.addSubscription(this.bll.stackedBarOptions$.subscribe(res => {
      if (this.isDestroyed || !res) {
        return;
      }
      const id = 'stacked-bar-chart-container';
      const dom = document.getElementById(id);
      let height: number = 300;
      const length = this.bll.floors?.length;
      if (length) {
        height = length * 70;
        height = length > 6 ? height : (height + 50);
        dom.style.height = `${height}px`;
      }
      dom.style.width = '100%';
      this.showChart = true;
      this.initChart(id, res, null, { height });
    }));
  }

  private sensorDataChart(): void {
    this.addSubscription(this.bll.sensorDataOptions$.subscribe(res => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.showChart = true;
      this.initChart('sensor-data-bar-container', res);
    }));
  }

  private utilizationGaugeChart(): void {
    this.addSubscription(this.bll.utilizationGaugeOptions$.subscribe(res => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.showChart = true;
      this.initChart('utilization-gauge-container', res);
    }));
  }

  private bookingDataChart(): void {
    this.addSubscription(this.bll.bookingDataOptions$.subscribe(res => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.showChart = true;
      this.initChart('booking-data-bar-container', res);
    }));
  }

  private bookingGaugeChart(): void {
    this.addSubscription(this.bll.bookingGaugeOptions$.subscribe(res => {
      if (this.isDestroyed || !res) {
        return;
      }
      this.showChart = true;
      this.initChart('booking-gauge-container', res);
    }));
  }

  mouseleave(index: number): void {
    switch (index) {
      case 0: this.tooltip_by_floor = 0; break;
      case 1: this.tooltip_sensor = 0; break;
      case 2: this.tooltip_booking = 0; break;
    }
  }

  mouseover(index: number): void {
    switch (index) {
      case 0: this.tooltip_by_floor = 1; break;
      case 1: this.tooltip_sensor = 1; break;
      case 2: this.tooltip_booking = 1; break;
    }
  }

}
