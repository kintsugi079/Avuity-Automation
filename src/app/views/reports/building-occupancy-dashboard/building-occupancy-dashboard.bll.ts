
import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Subject, take } from 'rxjs';
import { BaseReportBll } from '../base.report.bll';
import { SensorAssets } from './building-occupancy-dashboard.model';

@Injectable()
export class BuildingOccupancyDashboardBll extends BaseReportBll {

  startDate = new Date();

  readonly maxDate: Date = new Date();

  assets: any;

  building: string;

  buildingData: any;

  // lastUpdateTime: string = this.moment().format('MM/DD/YY @ hh:mmA');

  private allBuildings: any[];

  private allFloors: any[] = [];

  private stackedBarData: any = {
    categories: [],
    dataSeriesOne: [],
    dataSeriesTwo: [],
    dataSeriesOverlapped: [],
    legendData: ['Booked', 'Total Bookable'],
    color: ['#D4501A', '#0067A5'],
    grid: { top: 20, left: 10, right: 120, bottom: 10, containLabel: true },
  };

  private sensorDataBar: any = {
    categories: ['Over Capacity', 'At Capacity', 'Occupied', 'Not Occupied'],
    values: [],
    formatter: null,
    xAxisLabel: 'Total Areas: 0',
    barWidth: '50%'
  };

  private utilizationGaugeData: any = {
    data: [{ value: 0, name: 'Utilization for day' }]
  };

  private bookingDataBar: any = {
    categories: ['Booked and Checked in', 'Booked and Not Checked In', 'Available'],
    values: [],
    formatter: null,
    xAxisLabel: 'Areas Booked Right Now:  0',
    barWidth: '50%'
  };

  private bookingGaugeData: any = {
    data: [{ value: 0, name: 'Total Bookable Wkstn:  0' }]
  };

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private stackedBarOptions = new Subject<any>();
  stackedBarOptions$ = this.stackedBarOptions.asObservable();

  private sensorDataOptions = new Subject<any>();
  sensorDataOptions$ = this.sensorDataOptions.asObservable();

  private utilizationGaugeOptions = new Subject<any>();
  utilizationGaugeOptions$ = this.utilizationGaugeOptions.asObservable();

  private bookingDataOptions = new Subject<any>();
  bookingDataOptions$ = this.bookingDataOptions.asObservable();

  private bookingGaugeOptions = new Subject<any>();
  bookingGaugeOptions$ = this.bookingGaugeOptions.asObservable();

  get floors(): any[] {
    return this.buildingData?.floorData;
  }

  constructor(injector: Injector) {
    super(injector);
  }

  onBuildingChanged(): void {
    this.assets.floors = this.building ? this.allFloors.filter((x: any) => x.buildingId == this.building) : [];
    this.loadRealTimeData();
  }

  loadSensorAssets(): void {
    this.loadingSubject.next(true)
    let url: string = `assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0&only_xovis_sensor=0`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: SensorAssets) => {
          if (this.isDestroyed) {
            return;
          }
          const assets = { locations: [], buildings: [], floors: [] };
          assets.locations = res.data.map((obj) => { return { locationId: obj.locationId, locationName: obj.locationName } });
          assets.buildings = res.data.map((obj) => { return { locationId: obj.locationId, buildingId: obj.buildingId, buildingName: obj.buildingName } });
          assets.floors = res.data.map((obj) => { return { buildingId: obj.buildingId, floorId: obj.floorId, floorName: obj.floorName } });

          assets.locations = assets.locations.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === assets.locations.findIndex(obj => {
              return JSON.stringify(obj) === _thing;
            });
          });

          assets.buildings = assets.buildings.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === assets.buildings.findIndex(obj => {
              return JSON.stringify(obj) === _thing;
            });
          });

          assets.floors = assets.floors.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === assets.floors.findIndex(obj => {
              return JSON.stringify(obj) === _thing;
            });
          });

          assets.buildings.sort(function (a, b) {
            if (a.buildingName.toLowerCase() < b.buildingName.toLowerCase()) { return -1; }
            if (a.buildingName.toLowerCase() > b.buildingName.toLowerCase()) { return 1; }
            return 0;
          })

          this.allBuildings = assets.buildings;
          this.allFloors = assets.floors || [];
          this.assets = assets;

          this.storage.getReportsData().then((data) => {
            if (data) {
              for (let i = 0; i < this.allBuildings.length; i++) {
                if (data.building?.buildingId == this.allBuildings[i].buildingId) {
                  this.building = this.allBuildings[i].buildingId
                }
              }
            }
          })
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              this.loadingSubject.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              this.loadingSubject.next(false);
              break;
          }
        }
      }));
    this.loadingSubject.next(false);
  }

  private loadRealTimeData(): void {
    this.loadingSubject.next(true)
    let url: string = `report-real-time-dashboard/building-occ-dashboard?BuildingId=${this.building}&startDate=${this.moment(this.startDate).format('YYYY-MM-DD')}&startTime=${this.startTime}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe((buildings) => {
        if (this.isDestroyed) {
          return;
        }
        this.stackedBarData.categories = [];
        this.stackedBarData.dataSeriesOne = [];
        this.stackedBarData.dataSeriesTwo = [];
        //Building loop
        buildings.forEach((buliding: any) => {

          this.buildingData = buliding;
          this.buildingData.bookable = 0;
          this.buildingData.booked = 0;
          this.buildingData.capacity = 0;
          this.buildingData.checkedIn = 0;
          this.buildingData.notCheckedIn = 0;
          this.buildingData.occupants = 0;

          buliding.floorData.sort((a: any, b: any) => {
            const fa = Number(a.floorLevel || 0);
            const fb = Number(b.floorLevel || 0);
            return fb - fa;
          });

          //Floor loop
          Object.entries(buliding.floorData).forEach((item: any) => {
            let floor = item[1];
            floor.occupancy = parseFloat((floor.occupants * 100 / floor.capacity).toFixed(1))
            this.buildingData.bookable += floor.bookable;
            this.buildingData.booked += floor.booked;
            this.buildingData.occupants += floor.occupants;
            this.buildingData.capacity += floor.capacity;
            this.buildingData.checkedIn += floor.checkedIn;
            this.buildingData.notCheckedIn += floor.booked - floor.checkedIn;

            this.stackedBarData.categories.push(item[0]);
            this.stackedBarData.dataSeriesOne.push({
              value: parseInt(floor.booked),
              item: floor,
              floor: floor,
              itemStyle: {
                color: '#D4501A',
                borderColor: '#D4501A',
              },
            });

            this.stackedBarData.dataSeriesTwo.push({
              value: floor.bookable,
              item: floor,
              floor: floor,
              itemStyle: {
                color: '#0067A5',
                borderColor: '#0067A5'
              },
            });
          })
          //Floor loop end
          this.stackedBarData.categories.reverse();
          this.stackedBarData.dataSeriesOne.reverse();
          this.stackedBarData.dataSeriesTwo.reverse();

          this.sensorDataBar.values = [{ value: this.buildingData.overCapacity, itemStyle: { color: '#D8521A' } },
          { value: this.buildingData.atCapacity, itemStyle: { color: '#EEDF4E' } },
          { value: this.buildingData.occupied, itemStyle: { color: '#00946A' } },
          { value: this.buildingData.unOccupied, itemStyle: { color: '#0067A5' } }];
          this.sensorDataBar.xAxisLabel = 'Total Areas: ' + (this.buildingData.totalSensorArea);

          this.bookingDataBar.values = [{ value: this.buildingData.checkedIn, itemStyle: { color: '#D8521A' } },
          { value: this.buildingData.booked - this.buildingData.checkedIn, itemStyle: { color: '#0067A5' } },
          { value: this.buildingData.bookable - this.buildingData.booked, itemStyle: { color: '#00946A' } }];
          this.bookingDataBar.xAxisLabel = 'Areas Booked Right Now: ' + (this.buildingData.booked);
          this.utilizationGaugeData.data = [{ value: this.buildingData.buildingUtilization || 0, name: 'Utilization for day' }];
          this.bookingGaugeData.data = [{ value: this.buildingData.booked / this.buildingData.bookable * 100 || 0, name: 'Total Bookable Wkstn:  ' + this.buildingData.bookable }];

          // this.lastUpdateTime = this.moment().format('MM/DD/YY @ hh:mmA');
        })
        //Building loop end
        this.setStackedBarOption();
        this.setSensorDataOption();
        this.setUtilizationGaugeOptions();
        this.setBookingDataOption();
        this.setBookingGaugeOptions();
        this.loadingSubject.next(false)
      }));
  }

  private setSensorDataOption(): void {
    let option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line'
        },
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff'
        },
        formatter: null,
        padding: [5, 10]
      },
      grid: {
        top: 10,
        left: 10,
        right: 30,
        bottom: 25,
        containLabel: true
      },
      xAxis: [{
        type: 'value',
        name: 'Total Areas: ' + this.buildingData.totalSensorArea,
        nameLocation: 'middle',
        nameGap: 25,
        axisTick: {
          alignWithLabel: true
        },
        axisLabel: {
          show: true,
          color: '#0e86c2',
        },
      }],
      yAxis: [{
        type: 'category',
        axisTick: {
          show: false
        },
        inverse: true,
        triggerEvent: false,
        axisLabel: {
          show: true,
          formatter: (value: any, _index: number) => {
            return value.split('\n').join('\n');
          },
          color: '#0e86c2'
        },
        data: ['Over Capacity', 'At Capacity', 'Occupied', 'Not Occupied']
      }],
      series: [{
        name: 'Areas',
        type: 'bar',
        stack: 'vistors',
        barWidth: '50%',
        data: this.sensorDataBar.values,
        label: {
          show: true,
          position: 'right',
          valueAnimation: true
        }
      }]
    };
    this.sensorDataOptions.next(option);
  }

  private setStackedBarOption(): void {

    const option = {
      responsive: true,
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line'
        },
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff'
        },
        formatter: (series) => {
          let pBooked = parseFloat((series[0].data.item.booked / series[0].data.item.bookable * 100).toFixed(1));
          return '<strong>Booked:</strong> ' + series[0].data.item.booked + ' <br/>' +
            '<strong>Total Bookable:</strong> ' + series[0].data.item.bookable + ' <br/>' +
            '<strong>% Booked:</strong> ' + (pBooked || 0) + '%';
        },
        padding: [5, 10]
      },
      legend:
      {
        orient: 'vertical',
        right: 0,
        show: true,
        selectedMode: false,
        data: ['Booked', 'Total Bookable']
      },
      color: this.stackedBarData.color,
      grid: {
        top: '10px',
        left: '10px',
        right: '20%',
        bottom: '10px',
        containLabel: true
      },
      xAxis: {
        type: 'value',
        nameLocation: 'middle',
        nameTextStyle: {
          padding: [10, 0, 0, 0]
        },
        axisLabel: {
          color: '#0e86c2'
        }

      },
      yAxis: [{
        type: 'category',
        //position:'right',
        data: this.stackedBarData.categories,
        axisLabel: {
          show: true,
          interval: 0,
          formatter: (id: string, _index: number) => {
            const floors = this.floors;
            const floor = floors && floors[id];
            return (
              'Floor: ' + floor?.floorName + '\nOccupants: ' + floor?.occupants + '\nCapacity: ' + floor?.capacity
            );
          },
          color: '#0e86c2'
        },
        axisTick: {
          show: true
        },
        splitLine: {
          show: false
        }
      }
      ],
      series: [
        {
          type: 'bar',
          name: this.stackedBarData.legendData[0],
          stack: 'total',
          barWidth: '40%',
          barGap: '5%',
          label: {
            show: true,
            position: 'right',
            color: 'black'
          },
          data: this.stackedBarData.dataSeriesOne
        },
        {
          type: 'bar',
          name: this.stackedBarData.legendData[1],
          stack: 'total1',
          barWidth: '40%',
          label: {
            show: true,
            position: 'right',
            color: 'black'
          },
          data: this.stackedBarData.dataSeriesTwo
        }
      ]
    };
    this.stackedBarOptions.next(option);
  }

  private setUtilizationGaugeOptions(): void {
    let option = {
      series: [
        {
          name: 'Time Used',
          type: 'gauge',
          axisLine: {
            lineStyle: {
              width: 10,
              color: [
                [0.25, '#0067A5'],
                [0.5, '#00946A'],
                [0.75, '#EEDF4E'],
                [1, '#D8521A']
              ]
            }
          },
          progress: {
            show: true
          },
          title: {
            offsetCenter: [0, '80%'],
            fontSize: 12
          },
          detail: {
            valueAnimation: true,
            fontSize: 16,
            offsetCenter: [0, '50%'],
            formatter: (value: any) => {
              return '{value|' + parseFloat(value.toFixed(1)) + '%}\n{unit|' + 'Time Used' + '}';
            },
            rich: {
              value: {
                fontSize: 16,
                fontWeight: 'bolder',
                color: '#777'
              },
              unit: {
                fontSize: 12,
                color: '#999',
                padding: [0, 0, 0, 0]
              }
            }
          },
          data: this.utilizationGaugeData.data
        }
      ]
    }
    this.utilizationGaugeOptions.next(option);
  }

  private setBookingDataOption(): void {
    let option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: {
          type: 'line'
        },
        formatter: null,
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff'
        },
        padding: [5, 10]
      },
      grid: {
        top: 10,
        left: 10,
        right: 30,
        bottom: 25,
        containLabel: true
      },
      xAxis: [{
        type: 'value',
        name: 'Areas Booked Right Now: ' + (this.buildingData.booked),
        nameLocation: 'middle',
        nameGap: 25,
        axisTick: {
          alignWithLabel: true
        },
        axisLabel: {
          show: true,
          color: '#0e86c2'
        }
      }],
      yAxis: [{
        type: 'category',
        axisTick: {
          show: false
        },
        inverse: true,
        triggerEvent: false,
        axisLabel: {
          show: true,
          formatter: (value: any, _index: number) => {
            return value.split('\n').join('\n');
          },
          color: '#0e86c2'
        },
        data: ['Booked and Checked in', 'Booked and Not Checked In', 'Available'],
      }],
      series: [{
        name: 'Areas',
        type: 'bar',
        stack: 'vistors',
        barWidth: '50%',
        data: this.bookingDataBar.values,
        label: {
          show: true,
          position: 'right',
          valueAnimation: true
        },
      }]
    };
    this.bookingDataOptions.next(option);
  }

  private setBookingGaugeOptions(): void {
    let option = {
      series: [
        {
          name: 'Booked',
          type: 'gauge',
          axisLine: {
            lineStyle: {
              width: 10,
              color: [
                [0.25, '#0067A5'],
                [0.5, '#00946A'],
                [0.75, '#EEDF4E'],
                [1, '#D8521A']
              ]
            }
          },
          progress: {
            show: true
          },
          title: {
            offsetCenter: [0, '80%'],
            fontSize: 12
          },
          detail: {
            valueAnimation: true,
            fontSize: 16,
            offsetCenter: [0, '50%'],
            formatter: (value: any) => {
              return '{value|' + parseFloat(value.toFixed(1)) + '%}\n{unit|' + 'Booked' + '}';
            },
            rich: {
              value: {
                fontSize: 16,
                fontWeight: 'bolder',
                color: '#777'
              },
              unit: {
                fontSize: 12,
                color: '#999',
                padding: [0, 0, 0, 0]
              }
            }
          },
          data: this.bookingGaugeData.data
        }
      ]
    }
    this.bookingGaugeOptions.next(option);
  }

}
