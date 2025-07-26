import { Injectable, Injector } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { BehaviorSubject, finalize, Subject, take } from 'rxjs';
import { DatesSelection, TimeRange } from '../../../../../commons/dates';
import { BaseReportBll } from '../../../../../views/reports/base.report.bll';
import { DateRangeFilter } from '../../models/filters/date-range-filter';
import { FilterType } from '../../models/filters/filter-type';
import { IWidgetBll } from '../../models/widget.bll';
import { LocationPerformace } from '../../models/widgets/location-performace';

@Injectable()
export class LocationPerformanceBll extends BaseReportBll implements IWidgetBll {

  form: FormGroup | null;

  locations: any[];

  buildings: any[];

  floors: any[];

  locationSelection: string; // location id

  buildingSelection: string; // building id

  floorSelection: string; // floor id

  private config: LocationPerformace;

  private allLocations: any[];

  private readonly chartConfig: any = {
    title: {
    },
    xAxis: {
      type: 'time',
      nameTextStyle: {
        padding: [10, 0, 0, 0]
      },
      axisLabel: {
        rotate: 60,
        showMinLabel: true,
        showMaxLabel: true,
        formatter: (value: any) => {
          if (typeof value == 'string') {
            return this.moment(value, 'YYYY-MM-DD').format('MM-DD-YY');
          } else {
            return this.moment(value).format('MM-DD-YY');
          }
        }
      },
      axisLine: {
        onZero: false
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        interval: 0,
        showMinLabel: true,
        showMaxLabel: true,
        color: '#0e86c2',
        formatter: (value: any) => {
          return value + '%';
        },
      }
    },
    grid: {
      left: 10,
      right: 10,
      bottom: 30,
      top: 40,
      containLabel: true
    },
    legend: {
      data: []
    },
    series: [{
      name: '',
      barMaxWidth: 30,
      itemStyle: {
        color: '#0072B2',
      },
      lineStyle: {
        width: 2
      },
      axisLabel: {
        rotate: 30
      },
      smooth: false,
      type: 'line',
      data: [],
      animationDuration: 1000,
      animationEasing: 'cubicInOut',
      label: {
        show: false,
        position: 'top',
        color: '#3888fa',
        fontSize: 12,
        formatter: (d: any) => {
          return d.value[1];
        }
      },
    },
    {
      name: '',
      barMaxWidth: 30,
      smooth: false,
      type: 'line',
      itemStyle: {
        color: '#109857'
      },
      lineStyle: {
        width: 2
      },
      areaStyle: {
        color: '#f3f8ff'
      },
      axisLabel: {
        rotate: 30
      },
      data: [],
      animationDuration: 1000,
      animationEasing: 'quadraticOut',
      label: {
        show: false,
        position: 'top',
        color: '#FF005A',
        fontSize: 12,
        formatter: (d: any) => {
          return d.value[1];
        }
      }
    }]
  };

  private readonly colors: string[] = [
    '#F76844',
    '#30A870',
    '#477FBA',
    '#FFB07A',
    '#ae1029',
    '#0065c2',
    '#26c238',
    '#9876aa',
    '#fb8649',
    '#57904b',
    '#d35b5c'
  ];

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

  setConfig(config: LocationPerformace): void {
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

  onLocationChange(value: string): void {
    this.locationSelection = value;
    this.buildings = [];

    this.allLocations.forEach(x => {
      if (this.locationSelection == x.locationId) {
        if (!this.buildings.find(b => b.buildingId == x.buildingId)) {
          this.buildings.push(x);
        }
      }
    });

    this.loadChartData();
  }

  onBuildingChange(_value: string): void {
    throw new Error('Method not implemented.');
  }

  onFloorChange(_value: string): void {
    throw new Error('Method not implemented.');
  }

  onDatesSelect(event: DatesSelection): void {
    this.dateChanged = !!event.startDate;
    this.dateSelection = event;
    this.loadChartData();
  }

  onTimesSelect(event: any): void {
    this.timeChanged = true;
    this.startTime = event.startTime;
    this.endTime = event.endTime;
    this.timeError = event.error;
    this.loadChartData();
  }

  onWeekdaySelectionChange(event: any): void {
    this.weekdays = event;
    this.loadChartData();
  }

  onWeekdaySelectionError(error: boolean): void {
    this.dateError = error;
  }

  loadAssets(): void {
    this.defineInitialValue(
      FilterType.DateRange,
      FilterType.TimeRange,
      FilterType.Weekdays
    );
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=2';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items = res.data || [];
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

          this.locations = this.allLocations.filter((a, i) => {
            return i === this.allLocations.findIndex(b => a.locationId == b.locationId);
          });

          this.assetsSubject.next(true);

          this.defineInitialValue(FilterType.Location);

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
      if (!value) continue;

      switch (type) {
        case FilterType.Location:
          this.setLocation(value);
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
        case FilterType.TimeRange:
          {
            const range = value as TimeRange;
            this.startTime = range.startTime;
            this.endTime = range.endTime;
          }
          break;
        case FilterType.Weekdays:
          this.weekdays = value;
          break;
        default:
          break;
      }
    }

  }

  private setLocation(value: string): void {
    const control = this.getControl('location');
    if (control) {
      control.setValue(value);
    } else {
      this.onLocationChange(value);
    }
  }

  private loadChartData(): void {
    if (!this.buildings?.length) {
      return;
    }
    if (this.dateError || this.timeError) {
      return;
    }
    this.loadingSubject.next(true);
    const startTime = this.moment(this.startTime, 'hh:mm a').format('hh:mm A');
    const endTime = this.moment(this.endTime, 'hh:mm a').format('hh:mm A');

    const url = `report-location-performance/avg-peak-people?locationId=${this.locationSelection}&groupBy=BuildingId&startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=${startTime}&endTime=${endTime}&weekdays[]=${this.weekdays.join(
      '&weekdays[]='
    )}`;

    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }

          const avgPeopleData = res.data;

          const buildingData = {
            seriesOneData: [],
            seriesTwoData: [],
            legend: ['Average People', 'Peak People'],
            yAxisFormatter: (value: any) => {
              return value;
            }
          }

          const chart = this.chartConfig;
          chart.legend.data = [];
          chart.legend.bottom = 0;
          chart.series = [];
          chart.yAxis.axisLabel.formatter = buildingData.yAxisFormatter;
          chart.grid.bottom = this.buildings.length > 2 ? (this.buildings.length / 2) * 25 : 35;
          chart.title = {
            text: 'Avg. / Peak People',
            textStyle: {
              color: this.chartTitileColor,
              fontSize: 16
            },
            left: 'left',
            top: 'top'
          };

          const dates = [];
          for (let m = this.moment(this.dateRange.from); m.isSameOrBefore(this.moment(this.dateRange.to)); m.add(1, 'days')) {
            const weekday = this.weekdayList.find(day => day.label == m.format('ddd')).value;
            if (this.weekdays.includes(weekday)) {
              dates.push(m.format('YYYY-MM-DD'));
            }
          }
          chart.xAxis.type = dates.length < 8 ? 'category' : 'time',
            this.buildings.forEach((building, i) => {
              let seriesDataAvg = [], seriesDataPeak = [];
              dates.forEach(date => {
                let item = avgPeopleData.find(i => i.BuildingId === building.buildingId && i.date == date);
                if (item) {
                  seriesDataAvg.push([date, item.avgPeople]);
                  seriesDataPeak.push([date, item.peakPeople]);
                } else {
                  seriesDataAvg.push([date, 0]);
                  seriesDataPeak.push([date, 0]);
                }
              });

              chart.legend.data.push(building.buildingName + '(Avg.)');

              chart.series.push({
                name: building.buildingName + '(Avg.)',
                type: 'line',
                lineStyle: {
                  width: 2
                },
                itemStyle: { color: this.colors[i] },
                axisLabel: {
                  interval: 0,
                  rotate: 30
                },
                data: seriesDataAvg
              });

              chart.legend.data.push(building.buildingName + '(Peak)');
              chart.series.push({
                name: building.buildingName + '(Peak)',
                type: 'line',
                lineStyle: {
                  width: 2,
                  type: 'dashed'
                },
                itemStyle: { color: this.colors[i] },
                axisLabel: {
                  interval: 0,
                  rotate: 30
                },
                data: seriesDataPeak
              });
            });
          this.chartSubject.next(chart);
        },
        error: this.errorFn
      }));
  }

}
