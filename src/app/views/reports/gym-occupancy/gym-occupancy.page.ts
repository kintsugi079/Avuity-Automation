import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { ResizeSensor, ResizeSensorCallback } from 'css-element-queries';
import { fromEvent } from 'rxjs';
import { BarChartComponent } from '../../../views/shared/charts/bar-chart/bar-chart.component';
import { CalendarHeatmapComponent } from '../../../views/shared/charts/calendar-heatmap/calendar-heatmap.component';
import { BaseReport } from '../base.report';
import { GymOccupancyBll } from './gym-occupancy.bll';
import { GymConfig } from './gym-occupancy.model';

// Fallback colors
const colors: any = {
  bgColor: '#e0e0e0',
  fontColor: '#000000'
};

@Component({
  standalone: true,
  selector: 'app-gym-occupancy',
  templateUrl: './gym-occupancy.page.html',
  styleUrls: ['./gym-occupancy.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatCardModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    BarChartComponent,
    CalendarHeatmapComponent
  ],
  providers: [GymOccupancyBll]
})
export class GymOccupancyPage extends BaseReport implements OnInit {

  private mapHeight: number;

  private refreshMap: any;

  get config(): GymConfig | undefined {
    return this.bll.config;
  }

  get building(): string {
    return this.config?.buildingName || '';
  }

  get floor(): string {
    return this.config?.floorName || '';
  }

  get isLoading(): boolean {
    return this.bll.isLoading;
  }

  get isSmallScreen(): boolean {
    return this.windowWidth < 425;
  }

  get headerStyle(): any {
    const style = {};
    const config = this.config || colors;
    style['background-color'] = config.bgColor;
    style['color'] = config.fontColor;
    return style;
  }

  get fontStyle(): any {
    const style = {};
    const config = this.config || colors;
    style['color'] = config.fontColor;
    return style;
  }

  get timesChartStyle(): any {
    const style = {};
    style['height'] = '300px';
    if (this.isSmallScreen) {
      style['height'] = '260px';
      style['padding'] = '0';
    }
    return style;
  }

  constructor(public bll: GymOccupancyBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.autoRefreshMap();
    this.addResizeEvent();
  }

  protected onDestroy(): void {
    if (this.refreshMap) {
      clearInterval(this.refreshMap);
    }
    super.onDestroy();
  }

  private addResizeEvent(): void {
    const el = document.getElementById('map-container');
    this.addSubscription(fromEvent(window, 'resize').subscribe((event: any) => {
      this.windowWidth = event.target.innerWidth;
      this.emitMapResize(el);
    }));
    const callback: ResizeSensorCallback = () => {
      if (this.isDestroyed) {
        return;
      }
      this.emitMapResize(el);
      sensor.detach(callback);
    };
    const sensor = new ResizeSensor(el, callback);
  }

  private emitMapResize(el: HTMLElement): void {
    const height = el?.clientHeight;
    if (height == this.mapHeight) {
      return;
    }
    this.mapHeight = height;
    const event = new CustomEvent('mapResize', { detail: { height } });
    window.dispatchEvent(event);
  }

  private autoRefreshMap(): void {
    this.refreshMap = setInterval(() => {
      if (this.isDestroyed) {
        return;
      }
      this.bll.refreshMap();
    }, 1000 * 60); // 1 minute
  }

}
