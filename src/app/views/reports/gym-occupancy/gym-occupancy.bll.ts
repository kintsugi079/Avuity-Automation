import { Injectable, Injector } from '@angular/core';
import Map from 'ol/Map';
import Vector from 'ol/layer/Vector';
import { catchError, finalize, take, throwError } from 'rxjs';
import { Weekday } from '../../../commons/days';
import { MapService } from '../../../services/map/map.service';
import { BaseReportBll } from '../base.report.bll';
import { GymConfig, layer, mapData } from './gym-occupancy.model';

@Injectable()
export class GymOccupancyBll extends BaseReportBll {

  readonly days: Weekday[] = [
    { label: 'Saturday', value: 6 },
    { label: 'Sunday', value: 7 },
    { label: 'Monday', value: 1 },
    { label: 'Tuesday', value: 2 },
    { label: 'Wednesday', value: 3 },
    { label: 'Thursday', value: 4 },
    { label: 'Friday', value: 5 }
  ];

  selectedDay: Weekday;

  startDate: string;

  endDate: string; // 8 weeks later

  config: GymConfig;

  loadMap: boolean;

  currentOccupancy: number = 0;

  isLoading: boolean;

  isLoadingPoularTimes: boolean;

  isLoadingAvgPeople: boolean;

  popularTimes: any;

  calendar: any;

  private readonly timesChartConfig: any = {
    tooltipFormatter: (params: any[]) => {
      const p = params[0];
      const val = parseFloat(p.value);
      const date = this.moment(p.axisValue, ['ha']).format('hh:00a');
      let tooltip = '<div style="margin-left:3px;"><strong>Time:</strong> ' + date + '</div>';
      tooltip += '<span style="font-size:25px;color:' + p.color + '">\u25CF</span>';
      tooltip += '<strong>Avg. People :</strong> ' + val.toFixed(1) + ' <br/>';
      return tooltip;
    },
    barWidth: '50%'
  };

  private map: Map;

  private layers: layer[];

  get canRefresh(): boolean {
    return !this.isDestroyed && !this.isLoading && !!this.floorId && !!this.map && !!this.layers;
  }

  get floorId(): string {
    return this.config?.FloorId;
  }

  get weekday(): string {
    return this.selectedDay?.label;
  }

  constructor(
    injector: Injector,
    private mapService: MapService
  ) {
    super(injector);
    this.init();
  }

  private init(): void {
    this.subscribeRoute();
    const day = this.moment().format('dddd');
    const found = this.days.find(x => x.label == day);
    this.selectedDay = found || this.days[2];

    const lastDate = this.moment().subtract(1, 'days');
    this.startDate = this.moment(lastDate).subtract(8, 'weeks').format('YYYY-MM-DD');
    this.endDate = lastDate.format('YYYY-MM-DD');
  }

  protected onDestroy(): void {
    this.clearMap();
    super.onDestroy();
  }

  private subscribeRoute(): void {
    this.addSubscription(this.route.queryParams.subscribe(params => {
      const id = params['mapId'];
      if (!id) return;
      this.loadConfig(id);
    }));
  }

  private loadConfig(id: string): void {
    this.isLoading = true;
    const url = `gym-occupancy-config?MapId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.isLoading = false;
          return throwError(() => error);
        })
      )
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.config = res?.items[0];
          const floorId = this.floorId;
          this.loadMapData(floorId);
          this.loadPopularTimes(floorId);
          this.loadCalendarData(floorId);
        },
        error: this.errorFn
      }), 'mapConfigSub');
  }

  private loadMapData(floorId: string): void {
    this.isLoading = true;
    const url = `gym-occupancy-config/map-data?FloorId=${floorId}`;
    this.addSubscription(this.api.get(url)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.isLoading = false;
          return throwError(() => error);
        })
      )
      .subscribe({
        next: (data: mapData) => {
          if (this.isDestroyed) {
            return;
          }
          this.clearMap();
          this.drawMap(data);
          this.loadAreaColors(floorId);
        },
        error: this.errorFn
      }), 'mapDataSub');
  }

  private drawMap(data: mapData): void {
    this.layers = data.layers.map(raw => {
      return {
        data: raw,
        isSensor: 0,
        color: null,
        waiting: null,
        occupancy: null
      };
    });
    const id: string = 'gym-occupancy-map';
    this.map = this.mapService.generateMap(data.map, id);
    const features = this.mapService.createFeatures(this.layers);
    this.map.getLayers().extend([features]);
  }

  private loadAreaColors(floorId: string): void {
    this.isLoading = true;
    const url = `map/get-area-colors?floorId=${floorId}&key=AreaId`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.isLoading = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed || !this.layers) {
            return;
          }
          const colors = res.colors;
          this.currentOccupancy = colors.floorOccupancy;
          const keys = Object.keys(colors);
          const len = this.layers.length;
          for (let i = 0; i < len; i++) {
            const l = this.layers[i];
            const size = keys.length;
            for (let j = 0; j < size; j++) {
              const key = keys[j];
              if (l.data.AreaId == key) {
                const c = colors[key];
                l.waiting = c.waiting;
                l.occupancy = c.occupancy;
                l.temperature = c.temperature;
                l.humidity = c.humidity;
                l.sound = c.sound;
                l.light = c.light;
                l.sensorStatus = c.sensorStatus;
                l.sensorStatusMessage = c.sensorStatusMessage;
                const occupancy = l.occupancy;
                if (occupancy == 0) {
                  l.color = 0; // green
                } else if (occupancy > 0) {
                  l.color = 2; // red
                }
              }
            }
          }
          this.redrawOriginalLayers();
          this.loadMap = true;
        },
        error: this.errorFn
      }), 'areaColorsSub');
  }

  private loadPopularTimes(floorId: string): void {
    this.isLoadingPoularTimes = true;
    let url = `gym-occupancy-config/get-popular-times?FloorId=${floorId}&weekDay=${this.weekday}`;
    url = `${url}&startDate=${this.startDate}&endDate=${this.endDate}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.isLoadingPoularTimes = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          const times = { categories: [], values: [] };
          const temp = {};
          const size = items.length;
          for (let i = 0; i < size; i++) {
            const x = items[i];
            if (this.moment(x.date).format('dddd') == this.weekday) {
              temp[x.hour] = x.avgOccupancy;
            }
          }
          for (let i = 0; i < 24; i++) {
            const x = temp[i];
            const hour = this.moment(i, ['HH']).format('ha');
            const value = x ? Math.round(x) : 0;
            times.categories.push(hour);
            times.values.push(value);
          }
          this.popularTimes = { ...times, ...this.timesChartConfig };
        },
        error: this.errorFn
      }), 'popularTimesSub');
  }

  private loadCalendarData(floorId: string): void {
    this.isLoadingAvgPeople = true;
    let url = `gym-occupancy-config/get-calendar-data?FloorId=${floorId}`;
    url = `${url}&startDate=${this.startDate}&endDate=${this.endDate}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.isLoadingAvgPeople = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          const calendar: any = { data: [] };
          calendar.startDate = this.startDate;
          calendar.endDate = this.endDate;
          const startDate = this.moment(this.startDate);
          const endDate = this.moment(this.endDate);
          let temp = {};
          let max = 0;
          items.forEach((x: any) => {
            temp[x.date] = x.avgOccupancy;
            max = Math.max(x.avgOccupancy, max);
          });
          const values = [];
          do {
            const date = startDate.clone().format('YYYY-MM-DD');
            values.push([date, temp[date] || 0]);
          } while (startDate.add(1, 'days').diff(endDate) <= 0);
          max = Math.max(Math.ceil(max / 10) * 10, 20);
          let min = 0, gap = max / 10;
          const pieces: any = [{ max: 0 }, { min: max - gap }];
          for (let i = 0; i < 9; i++) {
            pieces.push({ min: min, max: min + gap });
            min += gap;
          }
          calendar.max = max;
          calendar.pieces = pieces;
          calendar.values = values;
          this.calendar = calendar;
        },
        error: this.errorFn
      }), 'calendarDataSub');
  }

  private redrawOriginalLayers(): void {
    if (!this.map || !this.layers) return;
    const mapLayers = [...this.map.getLayers().getArray()];
    mapLayers.forEach(layer => {
      if (layer instanceof Vector) {
        this.map.removeLayer(layer);
      }
    });
    const features = [this.mapService.createFeatures(this.layers)];
    this.map.getLayers().extend(features);
  }

  private clearMap(): void {
    const map = this.map;
    if (!map) return;
    const mapLayers = [...map.getLayers().getArray()];
    mapLayers.forEach(x => map.removeLayer(x));
    map.setTarget(null);
    map.dispose();
    this.map = null;
  }

  refreshMap(): void {
    if (!this.canRefresh) {
      return;
    }
    this.loadAreaColors(this.floorId);
  }

  isDaySelected(day: Weekday): boolean {
    return day.value == this.selectedDay?.value;
  }

  onDaySelection(day: Weekday): void {
    if (this.isDaySelected(day)) {
      return;
    }
    this.selectedDay = day;
    this.loadPopularTimes(this.floorId);
  }

  onPreviousDay(): void {
    const current = this.days.indexOf(this.selectedDay);
    const prev = current == 0 ? 6 : current - 1;
    this.selectedDay = this.days[prev];
    this.loadPopularTimes(this.floorId);
  }

  onNextDay(): void {
    const current = this.days.indexOf(this.selectedDay);
    const next = current == 6 ? 0 : current + 1;
    this.selectedDay = this.days[next];
    this.loadPopularTimes(this.floorId);
  }

}
