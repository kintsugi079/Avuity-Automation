import { Injectable, Injector } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { BehaviorSubject, finalize, Subject, take } from 'rxjs';
import { DatesSelection } from '../../../../../commons/dates';
import { BaseReportBll } from '../../../../../views/reports/base.report.bll';
import { DateRangeFilter } from '../../models/filters/date-range-filter';
import { FilterType } from '../../models/filters/filter-type';
import { IWidgetBll } from '../../models/widget.bll';
import { MostBookedFloors } from '../../models/widgets/most-booked-floors';

@Injectable()
export class MostBookedFloorsBll extends BaseReportBll implements IWidgetBll {

  form: FormGroup | null;

  locations: any[];

  buildings: any[];

  floors: any[];

  locationSelection: string[] = []; // location ids

  buildingSelection: string[] = []; // building ids

  floorSelection: string[] = []; // floor ids

  mostBooked: any[] = [];

  private config: MostBookedFloors;

  private assetData: any[] = [];

  private allLocations: any[];

  private allBuildings: any[];

  private readonly colors: string[] = [
    '#1890FF',
    '#13CE66',
    '#FFD75D',
    '#FF4949'
  ];

  private topAreaFormatter = (params: any[]) => {
    const color = params[0].color;
    const data = params[0].data;
    return '<span style="margin-right:5px;font-size:25px;color:' + color + '">\u25CF</span>Floor : <strong>' + data.areaName.replace('\n', ' > ') + '</strong><br/>' +
      '<span style="margin-right:5px;font-size:25px;color:' + color + '">\u25CF</span>Booked : <strong>' + data.value + '</strong> hours <br/>';
  }

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private assetsSubject = new BehaviorSubject<boolean>(null);
  assets$ = this.assetsSubject.asObservable();

  private chartSubject = new Subject<any>();
  chart$ = this.chartSubject.asObservable();

  get chartTitileColor(): string {
    return this.config.chartTitileColor;
  }

  constructor(injector: Injector) {
    super(injector);
  }

  setConfig(config: MostBookedFloors): void {
    this.config = config;
  }

  setForm(form: FormGroup): void {
    this.form = form;
  }

  getControl(key: string): FormControl {
    return this.form?.controls[key] as FormControl;
  }

  get(key: string): any {
    return this.getControl(key).value;
  }

  onLocationChange(value: string[]): void {
    this.locationSelection = value;
    this.buildings = [];

    const buildingIds: string[] = this.allBuildings.map(x => x.buildingId);
    this.allLocations.forEach(x => {
      if (this.locationSelection.includes(x.locationId)) {
        if (!this.buildings.find(b => b.buildingId == x.buildingId) && buildingIds.includes(x.buildingId)) {
          this.buildings.push(x);
        }
      }
    });

    const buildings: string[] = this.buildings.map(x => x.buildingId);
    this.setBuilding(buildings);
  }

  onBuildingChange(value: string[]): void {
    if (this.buildingSelection.equals(value)) {
      return;
    }
    this.buildingSelection = value;
    this.loadChartData();
  }

  onDatesSelect(event: DatesSelection): void {
    this.dateChanged = !!event.startDate;
    this.dateSelection = event;
    this.loadBuildings();
  }

  onFloorChange(_value: string): void {
    throw new Error('Method not implemented.');
  }

  onTimesSelect(_event: any): void {
    throw new Error('Method not implemented.');
  }

  onWeekdaySelectionChange(_event: any): void {
    throw new Error('Method not implemented.');
  }

  onWeekdaySelectionError(_error: boolean): void {
    throw new Error('Method not implemented.');
  }

  loadAssets(): void {
    this.defineInitialValue(FilterType.DateRange);
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=0&with_line_counter_sensor=0&only_xovis_sensor=0';
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items = res.data || [];
          this.assetData = items;
          this.allLocations = items.map((x: any) => {
            return {
              locationId: x.locationId,
              locationName: x.locationName,
              buildingId: x.buildingId,
              buildingName: x.buildingName,
              floorId: x.floorId,
              floorName: x.floorName
            };
          });

          this.loadBuildings();
        },
        error: this.errorFn
      }));
  }

  private defineInitialValue(...allowed: string[]): void {

    let fields = this.config.filters.fields;
    if (allowed?.length) {
      fields = fields.filter(x => allowed.includes(x.type));
    }

    const length = fields.length;
    for (let i = 0; i < length; i++) {
      const filter = fields[i];
      const type = filter.type;
      const value = filter.defaultValue;

      switch (type) {
        case FilterType.Location:
          this.setLocation(value);
          break;
        case FilterType.Building:
          this.setBuilding(value);
          break;
        case FilterType.DateRange:
          {
            const df = filter as DateRangeFilter;
            const range = df.getSelection(value);
            if (range) {
              this.dateRange = {
                from: range.startDate.toString(),
                to: range.endDate.toString()
              };
            }
          }
          break;
        default:
          break;
      }
    }
  }

  private setLocation(value: string[]): void {
    const control = this.getControl('location');
    value = value || this.locationSelection;
    if (control) {
      control.setValue(value);
    } else {
      this.onLocationChange(value);
    }
  }

  private setBuilding(value: string[]): void {
    const control = this.getControl('building');
    value = value || this.buildingSelection;
    if (control) {
      control.setValue(value);
    } else {
      this.onBuildingChange(value);
    }
  }

  private getColor(val: number): string | null {
    if (val < 26) {
      return this.colors[0];
    }
    if (val > 25 && val < 51) {
      return this.colors[1];
    }

    if (val > 50 && val < 76) {
      return this.colors[2];
    }

    if (val > 75) {
      return this.colors[3];
    }
    return null;
  }

  private loadBuildings(): void {
    this.loadingSubject.next(true);
    const start = this.moment(this.dateRange.from).format('YYYY-MM-DD');
    const end = this.moment(this.dateRange.to).format('YYYY-MM-DD');
    const url = `reports/buildings?startDate=${start}&endDate=${end}&bookable_wkstn_only=1&booked_today_only=0`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe(async (res) => {
        if (this.isDestroyed) {
          return;
        }
        const allowedLocations = await this.storage.getAllowedLocations();
        if (allowedLocations?.length > 0) {
          res.items = res.items.filter((x: any) => allowedLocations.includes(x.LocationId));
        }

        this.allBuildings = res.items.map((x: any) => {
          return {
            locationId: x.LocationId,
            buildingId: x.BuildingId,
            buildingName: x.buildingName
          }
        });

        let locations = [];

        for (let [_key1, l] of Object.entries(this.allLocations)) {
          for (let [_key2, b] of Object.entries(this.allBuildings)) {
            if (b.locationId == l.locationId) {
              locations.push(l);
            }
          }
        }

        locations = locations.map(x => {
          return {
            locationId: x.locationId,
            locationName: x.locationName
          };
        });

        this.locations = locations.filter((thing, index) => {
          const _thing = JSON.stringify(thing);
          return index === locations.findIndex(obj => {
            return JSON.stringify(obj) === _thing;
          });
        });

        this.locationSelection = this.locations.map(x => x.locationId);

        this.defineInitialValue(FilterType.Location, FilterType.Building);

        this.assetsSubject.next(true);
      }));
  }

  private loadChartData(): void {
    const start = this.moment(this.dateRange.from).format('YYYY-MM-DD');
    const end = this.moment(this.dateRange.to).format('YYYY-MM-DD');
    const utilizationByWorkStation: any = {
      seriesOneData: [],
      legend: ['Booked desks / Total Bookable'],
      yAxisFormatter: (value: any) => {
        return value + '%';
      }
    };
    const utilizationByHour: any = {
      seriesOneData: [],
      legend: ['Booked Hours / Total Bookable Hours'],
      yAxisFormatter: (value: any) => {
        return value + '%';
      }
    };
    const url = `reports/booking-utilization?startDate=${start}&endDate=${end}&buildingIds=${this.buildingSelection}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res.items;
          let bookableAreaCount = 0;
          const dayCount = this.moment(end).startOf('day').diff(this.moment(start).startOf('day'), 'days') + 1;
          this.allBuildings.forEach((x: any) => {
            if (x.bookable_area_count && this.buildingSelection.includes(x.buildingId)) {
              bookableAreaCount += (parseInt(x.bookable_wkstn_count) / dayCount);
            }
          });

          utilizationByWorkStation.seriesOneData = [];
          utilizationByHour.seriesOneData = [];

          let totalBookableTime = 0;
          for (let [_buildingId, buildingVal] of Object.entries(data.areaCount)) { // Building Loop
            for (let [_floorId, areaCount] of Object.entries(buildingVal)) { // Floor Loop
              totalBookableTime += parseInt(areaCount) * 9 * 60;
            }
          }

          let floorBookingTime = [];
          for (let [date, dateVal] of Object.entries(data.data)) { // Date Loop

            let totalBookedAreaCount = 0, totalBookedTime = 0;

            for (let [_buildingId, buildingVal] of Object.entries(dateVal)) { // Building Loop
              for (let [floorId, floorVal] of Object.entries(buildingVal)) { // Floor Loop
                let floorData = floorBookingTime.find(e => e.floorId == floorId);
                if (!floorData) {
                  floorData = {
                    floorId: floorId,
                    areaName: this.assetData.find(e => e.floorId == floorId).buildingName + '\n' + this.assetData.find(e => e.floorId == floorId).floorName,
                    value: 0
                  };
                  floorBookingTime.push(floorData);
                }
                for (let [_areaTypeId, areaTypeVal] of Object.entries(floorVal)) {//Area Type Loop
                  totalBookedAreaCount += parseInt(areaTypeVal.area_count);
                  totalBookedTime += parseInt(areaTypeVal.time_count);
                  floorData.value += parseInt(areaTypeVal.time_count) / 60;
                }
              }
            }
            totalBookableTime = bookableAreaCount * 9 * 60;
            utilizationByWorkStation.seriesOneData.push([date, bookableAreaCount && totalBookedAreaCount ? (totalBookedAreaCount * 100 / bookableAreaCount) : 0, totalBookedAreaCount, bookableAreaCount]);
            utilizationByHour.seriesOneData.push([date, totalBookableTime && totalBookedTime ? totalBookedTime * 100 / totalBookableTime : 0]);
          }
          const mostBooked = floorBookingTime.sort((a, b) => b.value - a.value).slice(0, 5);

          const mostUsedAmenitiesData = [];
          for (let [aminity, item] of Object.entries(data.amenity_count)) {
            mostUsedAmenitiesData.push({ areaName: aminity, value: Math.round(item['time_count'] / 60), color: '#13CE66' });
          }
          mostUsedAmenitiesData.sort((a, b) => b.value - a.value);

          const busiestDayData = [];
          for (let [day, item] of Object.entries(data.day_of_week_count)) {
            busiestDayData.push({ name: this.weekdayList.find(e => e.value == day).label, value: Math.round(item['time_count'] / 60) });
          }

          this.createChart(mostBooked);
        },
        error: this.errorFn
      }));
  }

  private createChart(mostBooked: any[]): void {
    const mostBookedCategories = [];
    const mostBookedValues = [];
    mostBooked.forEach(item => {
      mostBookedCategories.push(item.areaName);
      mostBookedValues.push({ ...item, ...{ value: parseFloat(item.value), itemStyle: { color: item.color ? item.color : this.getColor(parseFloat(item.value)) } } });
    });
    this.mostBooked = mostBooked;
    const chart = {
      title: {
        show: mostBookedCategories.length === 0,
        textStyle: {
          color: this.chartTitileColor, // '#0165c3'
          fontSize: 20
        },
        text: 'No data',
        left: 'center',
        top: 'center'
      },
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line'
        },
        formatter: this.topAreaFormatter,
        padding: [5, 10],
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff'
        },
      },
      grid: {
        top: 10,
        left: '3%',
        right: '8%',
        bottom: 25,
        containLabel: true
      },
      xAxis: [{
        type: 'value',
        name: 'Hours Booked',
        nameLocation: 'middle',
        nameGap: 35,
        nameTextStyle: {
          color: '#0e86c2',
        },
        axisLabel: {
          color: '#0e86c2',
        },
        axisTick: {
          alignWithLabel: true
        }
      }],
      yAxis: [{
        type: 'category',
        axisTick: {
          show: false
        },
        triggerEvent: true,
        inverse: true,
        axisLabel: {
          color: '#0e86c2',
          show: true,
          formatter: (value: any) => {
            return value.split('\n').join('\n');
          },
          clickable: true,
          silent: false,
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#0e86c2'
          }
        },
        data: mostBookedCategories
      }],
      series: [{
        name: 'Area',
        type: 'bar',
        stack: 'vistors',
        barWidth: '55%',
        data: mostBookedValues,
        label: {
          show: true,
          position: 'right',
          valueAnimation: true
        },
        animationDuration: 2000
      }]
    };
    this.chartSubject.next(chart);
  }

}
