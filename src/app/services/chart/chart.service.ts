import { Injectable } from '@angular/core';
import { ResizeSensor, ResizeSensorCallback } from 'css-element-queries';
import * as echarts from 'echarts';
import { EChartsType as Chart, ResizeOpts } from 'echarts';
import 'echarts/theme/macarons.js';
import { fromEvent } from 'rxjs';
import { Destroyer } from '../../commons/destroyer';
import { ChartEvent } from '../../commons/events/chart.event';

@Injectable()
export class ChartService extends Destroyer {

  private readonly sensors: ResizeSensor[] = [];

  private readonly charts: Chart[] = [];

  private readonly resizeFns: (() => void)[] = [];

  constructor() {
    super();
  }

  protected onDestroy(): void {
    this.detachSensors();
    this.disposeCharts();
    super.onDestroy();
  }

  private detachSensors(): void {
    const length = this.sensors.length;
    for (let i = 0; i < length; i++) {
      const sensor = this.sensors[i];
      sensor.detach();
    }
    this.sensors.length = 0;
  }

  private disposeCharts(): void {
    const length = this.charts.length;
    for (let i = 0; i < length; i++) {
      const chart = this.charts[i];
      this.disposeChart(chart);
    }
    this.charts.length = 0;
  }

  private disposeChart(chart: Chart): void {
    if (chart) {
      if (!chart.isDisposed()) {
        chart.dispose();
      }
      chart = null;
    }
  }

  findChart(id: string): Chart {
    const el = document.getElementById(id);
    return echarts.getInstanceByDom(el);
  }

  addResizeFn(fn: () => void): void {
    if (fn) {
      this.resizeFns.push(fn);
    }
  }

  asyncInitChart(id: string, option: any, event?: ChartEvent, opts?: ResizeOpts): void {
    const to = setTimeout(() => {
      try {
        if (this.isDestroyed) {
          return;
        }
        const chart = this.initChart(id, opts);
        chart.setOption(option, true);
        if (event) {
          event.chart = chart;
          chart.off(event.name).on(event.name, event.handler);
        }
      } catch (e: any) {
        console.error(e.message);
      } finally {
        clearTimeout(to);
      }
    });
  }

  private initChart(id: string, opts?: ResizeOpts): Chart {
    const el = document.getElementById(id);
    let chart = el && echarts.getInstanceByDom(el);
    if (chart == null) {
      chart = echarts.init(el, 'macarons'); // default theme 'macarons'
      this.addChart(chart);
      this.addResizeEvent(chart, opts);
      if (el.clientWidth == 0) {
        this.addResizeSensor(el, chart, opts);
      }
    } else {
      // Update chart resize event
      if (opts != null) {
        this.addResizeEvent(chart, opts);
        const event = new Event('resize');
        window.dispatchEvent(event);
      }
    }
    return chart;
  }

  private addResizeEvent(chart: Chart, opts?: ResizeOpts): void {
    this.addSubscription(fromEvent(window, 'resize').subscribe((_event: any) => {
      if (!chart || this.isDestroyed) {
        return;
      }
      for (let i = 0; i < this.resizeFns.length; i++) {
        this.resizeFns[i]();
      }
      chart.resize(opts);
    }), chart.id);
  }

  private addResizeSensor(el: HTMLElement, chart: Chart, opts?: ResizeOpts): void {
    const callback: ResizeSensorCallback = () => {
      if (!chart || this.isDestroyed) {
        return;
      }
      chart.resize(opts);
      sensor.detach(callback);
    };
    const sensor = new ResizeSensor(el, callback);
    this.sensors.push(sensor);
  }

  private addChart(chart: Chart): void {
    if (this.charts.includes(chart)) {
      return;
    }
    this.charts.push(chart);
  }

}
