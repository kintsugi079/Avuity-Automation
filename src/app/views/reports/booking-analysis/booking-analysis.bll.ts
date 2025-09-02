import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, Subject, take } from 'rxjs';
import { BaseReportBll } from '../base.report.bll';

@Injectable()
export class BookingAnalysisBll extends BaseReportBll {

  allAssets;
  assets;
  allLocations = [];
  allBuildings = [];
  allFloors = [];
  selectedLocation: string;
  selectedBuilding: string;
  location;
  buildingName;
  selectedFloors = [];
  interval = 'day';

  selectedLocationObj;
  selectedBuildingObj;
  //wrkstation Chart data variables

  workstationChartSettings = {
    legend: {
      //data: ["Wkstn Booked", "Total Bookable Wkstn", "People With Bookings"]
      data: ['Wkstn Booked', 'Total Bookable Wkstn', 'People With Bookings'],
      selected: { 'Wkstn Booked': true, 'Total Bookable Wkstn': true, 'People With Bookings': false },
    },
    xAxis: {
      data: [],
      type: 'category',
      axisTick: { show: false },
      nameLocation: "middle",
      nameTextStyle: {
        lineHeight: 56,
        color: "#74bfe4",
        verticalAlign: 'bottom',
        fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
        fontWeight: 'bold',
        fontSize: 12,
        padding: [20, 0, 0, 0],
      },
      axisLabel: {
        fontSize: 12,
        fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
        interval: 0,
        rotate: 60,
        showMinLabel: true,
        showMaxLabel: true,
        color: "#74bfe4"
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: "#74bfe4"
        }
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        // formatter: (val) => {return val + "%"},
        color: "#74bfe4"
      }
    },
    grid: {
      left: 10,
      right: 10,
      bottom: 20,
      top: 30,
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      padding: [5, 10],
      backgroundColor: "rgb(0 0 0 / 57%)",
      textStyle: {
        color: "#fff"
      },
      // formatter: '<b>Date:</b> {b} </br> <b>{a0}:</b> {c0}% </br> <b>{a1}:</b> {c1}% </br> <b>{a2}:</b> {c2}%'
      formatter: (params: any[]) => {
        let bookedPer = null;
        let wkstnBooked = 0
        let bookableWkstn = 0
        const m = this.moment(new Date(params[0].axisValue));
        let date: any;
        if (this.interval == 'day') {
          date = m.format('MMM. DD, YYYY');
        } else if (this.interval == 'week') {
          date = this.momentMax([this.moment(m).startOf('week'), this.moment(this.dateRange.from)]).format('MM-DD-YY') + ' to ' + this.momentMin([m.clone().endOf('week'), this.moment(this.dateRange.to)]).format('MM-DD-YY');
        } else if (this.interval == 'month') {
          date = m.format('MMM, YYYY');
        }

        let tooltip = '<div style="margin-left:3px;"><strong>Date:</strong> ' + date + '</div>';
        if (this.workstationChartSettings.legend.selected['Wkstn Booked']) {
          let data = params.find(element => element.seriesName == 'Wkstn Booked');
          wkstnBooked = data.value;
          tooltip += '<span style="font-size:25px;color:' + data.color + '">\u25CF</span><strong>' + data.seriesName + ':</strong> ' + wkstnBooked + ' wkstn <br/>';
        }
        if (this.workstationChartSettings.legend.selected['Total Bookable Wkstn']) {
          let data = params.find(element => element.seriesName == 'Total Bookable Wkstn');
          bookableWkstn = data.value;
          tooltip += '<span style="font-size:25px;color:' + data.color + '">\u25CF</span><strong>' + data.seriesName + ':</strong> ' + bookableWkstn + ' wkstn <br/>';
          if (wkstnBooked) {
            bookedPer = parseFloat(((wkstnBooked / bookableWkstn) * 100).toFixed(1));
          }
        }
        if (this.workstationChartSettings.legend.selected['People With Bookings']) {
          let data = params.find(element => element.seriesName == 'People With Bookings');
          tooltip += '<span style="font-size:25px;color:' + data.color + '">\u25CF</span><strong>' + data.seriesName + ':</strong> ' + data.value + '<br/>';
        }
        if (bookedPer != null) {
          tooltip += '<span style="font-size:25px;color:gray;">\u25CF</span><strong>% Booked:</strong> ' + bookedPer + '<br/>';
        }
        return tooltip;
      }
    },
    series: [],
  };

  //booking by hours Chart data variables

  bkngbyHoursChartSettings = {
    legend: {
      data: ["Hours Booked", "Hours Used (requires sensors)", "Hours Used Without Booking (requires sensors)"],
      selected: { 'Hours Booked': true, 'Hours Used (requires sensors)': true, 'Hours Used Without Booking (requires sensors)': false },

    },
    xAxis: {
      data: [],
      type: 'category',
      axisTick: { show: false },
      nameLocation: "middle",
      nameTextStyle: {
        lineHeight: 56,
        color: "#74bfe4",
        verticalAlign: 'bottom',
        fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
        fontWeight: 'bold',
        fontSize: 12,
        padding: [20, 0, 0, 0],
      },
      axisLabel: {
        fontSize: 12,
        fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
        interval: 0,
        rotate: 60,
        showMinLabel: true,
        showMaxLabel: true,
        color: "#74bfe4"
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: "#74bfe4"
        }
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        // formatter: (val) => {return val + "%"},
        color: "#74bfe4"
      }
    },
    grid: {
      left: 10,
      right: 10,
      bottom: 20,
      top: 30,
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      padding: [5, 10],
      backgroundColor: "rgb(0 0 0 / 57%)",
      textStyle: {
        color: "#fff"
      },
      formatter: (params: any) => {
        const m = this.moment(new Date(params[0].axisValue));
        let date: any;
        if (this.interval == 'day') {
          date = m.format('MMM. DD, YYYY');
        } else if (this.interval == 'week') {
          date = this.momentMax([this.moment(m).startOf('week'), this.moment(this.dateRange.from)]).format('MM-DD-YY') + ' to ' + this.momentMin([m.clone().endOf('week'), this.moment(this.dateRange.to)]).format('MM-DD-YY');
        } else if (this.interval == 'month') {
          date = m.format('MMM, YYYY');
        }
        let hrsUsed = 0
        let hrsBooked = 0
        let bookedPer = null;
        let tooltip = '<div style="margin-left:3px;"><strong>Date:</strong> ' + date + '</div>';
        if (this.bkngbyHoursChartSettings.legend.selected['Hours Booked']) {
          let data = params.find(element => element.seriesName == 'Hours Booked');
          hrsBooked = data.value;
          tooltip += '<span style="font-size:25px;color:' + data.color + '">\u25CF</span><strong>' + data.seriesName + ':</strong> ' + data.value + ' hrs <br/>';
        }
        if (this.bkngbyHoursChartSettings.legend.selected['Hours Used (requires sensors)']) {
          let data = params.find(element => element.seriesName == 'Hours Used (requires sensors)');
          hrsUsed = data.value;
          if (hrsBooked) {
            bookedPer = parseFloat(((hrsUsed / hrsBooked) * 100).toFixed(1));
          }
          tooltip += '<span style="font-size:25px;color:' + data.color + '">\u25CF</span><strong>' + data.seriesName + ':</strong> ' + data.value + ' hrs  <br/>';
        }
        if (this.bkngbyHoursChartSettings.legend.selected['Hours Used Without Booking (requires sensors)']) {
          let data = params.find(element => element.seriesName == 'Hours Used Without Booking (requires sensors)');
          tooltip += '<span style="font-size:25px;color:' + data.color + '">\u25CF</span><strong>' + data.seriesName + ':</strong> ' + data.value + ' hrs<br/>';
        }
        if (bookedPer != null) {
          tooltip += '<span style="font-size:25px;color:gray;">\u25CF</span><strong>Time Used:</strong> ' + bookedPer + '%<br/>';
        }
        return tooltip;
      }
    },
    series: [],
  };

  //booking in advance Chart data variables
  bkngInAdvanceChartSettings = {
    legend: {
      data: ["0 days", "1-2 days", "3-4 days", "5 or more days"]
    },
    xAxis: {
      name: '',
      data: [],
      type: 'category',
      axisTick: { show: false },
      nameLocation: "middle",
      boundaryGap: false,
      nameGap: 97,

      nameTextStyle: {
        lineHeight: 56,
        color: "#74bfe4",
        verticalAlign: 'bottom',
        fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
        fontWeight: 'bold',
        fontSize: 12,
        padding: [20, 0, 0, 0],
      },
      splitNumber: 0,
      axisLabel: {
        fontSize: 12,
        fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
        interval: 0,
        rotate: 60,
        showMinLabel: true,
        showMaxLabel: true,
        color: "#74bfe4"
      },
      axisLine: {
        show: true,
        lineStyle: {
          color: "#74bfe4"
        }
      },
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        color: "#74bfe4"
      }
    },
    grid: {
      left: 35,
      right: 10,
      bottom: 20,
      top: 30,
      containLabel: true
    },
    tooltip: {
      trigger: 'axis',
      padding: [5, 10],
      backgroundColor: "rgb(0 0 0 / 57%)",
      textStyle: {
        color: "#fff"
      },
      formatter: (params: any) => {
        var colorSpan = color => '<span style="display:inline-block;text-align: left;margin-right:5px;border-radius:10px;width:9px;height:9px;background-color:' + color + '"></span>';
        let rez = '<p style="text-align: left;">' + '<b>' + "Date" + '</b>' + ':' + ' ' + this.moment(new Date(params[0].axisValue)).format('ll') + '</p>';
        params.forEach(item => {
          if (item.seriesName == '0 days') {
            var xx = '<p style="text-align: left;">' + colorSpan(item.color) + ' ' + '<b>' + item.seriesName + '</b>' + ': ' + item.data + '</p>'
            rez += xx;
          }
          else if (item.seriesName == '1-2 days') {
            var xx = '<p style="text-align: left;">' + colorSpan(item.color) + ' ' + '<b>' + item.seriesName + '</b>' + ': ' + item.data + '</p>'
            rez += xx;
          }
          else if (item.seriesName == '3-4 days') {
            var xx = '<p style="text-align: left;">' + colorSpan(item.color) + ' ' + '<b>' + item.seriesName + '</b>' + ': ' + item.data + '</p>'
            rez += xx;
          }
          else if (item.seriesName == '5 or more days') {
            var xx = '<p style="text-align: left;">' + colorSpan(item.color) + ' ' + '<b>' + item.seriesName + '</b>' + ': ' + item.data + '</p>'
            rez += xx;
          }
        });
        return rez;
      }
    },
    series: [],
  };

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isResponseLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  private workStationChart = new Subject<any>();
  private bkngByHoursChart = new Subject<any>();
  private bkngInAdvanceChart = new Subject<any>();

  private wBkngFloorTblData: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private isLoadingwBkngFloorTblData: BehaviorSubject<boolean> = new BehaviorSubject<any>(null);

  private wBkngAreaTblData: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private isLoadingwBkngAreaTblData: BehaviorSubject<boolean> = new BehaviorSubject<any>(null);

  private woBkngFloorTblData: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private isLoadingwoBkngFloorTblData: BehaviorSubject<boolean> = new BehaviorSubject<any>(null);

  private woBkngAreaTblData: BehaviorSubject<any> = new BehaviorSubject<any>(null);
  private isLoadingwoBkngAreaTblData: BehaviorSubject<boolean> = new BehaviorSubject<any>(null);

  constructor(injector: Injector) {
    super(injector);
  }

  //#region : functions

  setWSLegends(legends): void {
    this.workstationChartSettings.legend.selected = legends;
  }

  setBHLegends(legends): void {
    this.bkngbyHoursChartSettings.legend.selected = legends;
  }

  getDate(dateStr) {
    if (this.interval == 'week') {
      var m = this.moment(dateStr, 'YYYY-MM-DD');
      return this.momentMax([this.moment(m).startOf('week'), this.moment(this.dateRange.from)]).format('MM-DD-YYYY');
    } else if (this.interval == 'month') {
      var m = this.moment(dateStr, 'YYYY-MM-DD');
      return this.momentMax([this.moment(m).startOf('month'), this.moment(this.dateRange.from)]).format('MM-DD-YYYY');
    }
    return dateStr;
  }

  getDateFromInterval(dateStr) {
    if (this.interval == 'day') {
      return this.moment(dateStr, 'YYYY-MM-DD').format('MMM. DD, YYYY');
    } else if (this.interval == 'week') {
      var m = this.moment(dateStr, 'YYYY-MM-DD');
      return this.momentMax([this.moment(m).startOf('week'), this.moment(this.dateRange.from)]).format('MM-DD-YY') + ' to ' + this.momentMin([m.clone().endOf('week'), this.moment(this.dateRange.to)]).format('MM-DD-YY');
    } else if (this.interval == 'month') {
      return this.moment(dateStr, 'YYYY-MM-DD').format('MMM, YYYY');
    }
  }

  async getAssets() {

    this.isLoading.next(true);

    //get data to set dropdowns
    return new Promise(async (resolve, reject) => {
      let url: string = `assets/get-assets-with-sensors?include_all_locations=1&with_line_counter_sensor=0&only_xovis_sensor=0`;
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            let assets = { locations: [], buildings: [], floors: [] };
            this.allAssets = res;
            assets.locations = res.data.map((obj) => {
              return {
                locationId: obj.locationId,
                locationName: obj.locationName,
              };
            });
            assets.buildings = res.data.map((obj) => {
              return {
                locationId: obj.locationId,
                buildingId: obj.buildingId,
                buildingName: obj.buildingName,
              };
            });
            assets.floors = res.data.map((obj) => {
              return {
                buildingId: obj.buildingId,
                floorId: obj.floorId,
                floorName: obj.floorName,
              };
            });

            assets.locations = assets.locations.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.locations.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            });

            assets.buildings = assets.buildings.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.buildings.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            });

            assets.floors = assets.floors.filter((thing, index) => {
              const _thing = JSON.stringify(thing);
              return (
                index ===
                assets.floors.findIndex((obj) => {
                  return JSON.stringify(obj) === _thing;
                })
              );
            });

            this.allBuildings = assets.buildings;
            this.allFloors = assets.floors;
            this.allLocations = assets.locations;
            if (this.location) {
              assets.buildings = assets.buildings.filter((building) => {
                return building.locationId === this.location;
              });
            }

            if (this.selectedBuilding) {
              assets.floors = assets.floors.filter((floor) => {
                return floor.buildingId === this.selectedBuilding;
              });
            }

            this.assets = assets;
            if (this.assets.floors)
              resolve(true);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                this.isLoading.next(false);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                this.isLoading.next(false);
                reject(error)
                break;
            }
          }
        }));
      this.isLoading.next(false);
    })
  }

  async onLocationChanged(location_param?) {
    this.isLoading.next(true);
    if (location_param) this.location = location_param
    if (this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter(
        (val) => {
          return val.locationId === this.location
        });
    }

    if (this.location !== this.selectedBuildingObj?.locationId) {
      this.selectedBuilding = '';
    }
    this.isLoading.next(false);
  }

  async onBuildingChanged(buidling_param?) {
    this.isLoading.next(true)
    if (buidling_param) this.selectedBuilding = buidling_param
    this.assets.buildings?.forEach((building) => {
      if (building.buildingId === this.selectedBuilding) {
        this.buildingName = building.buildingName;
      }
    });

    if (this.allFloors) {
      this.selectedFloors = []
      this.assets.floors = this.allFloors.filter((floor) => { return (floor.buildingId === this.selectedBuilding) });
    }
    this.assets.floors.forEach(floor => {
      this.selectedFloors.push(floor.floorId)
    });

    this.isLoading.next(false)
  }

  async onFloorsSelected() {

  }

  async getBookingsByWorkstationChart(sTime, eTime) {

    let url: string = `report-hoteling-analysis/booking-by-work-station?startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')
      }&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')
      }&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
        '&weekdays[]='
      )}&floorIds[]=${this.selectedFloors.join('&floorIds[]=')}`;

    url += '&interval=' + this.interval;

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data: any = Object.values(res.data);
          data.sort((a, b) => this.moment(a.date, 'YYYY-MM-DD').diff(this.moment(b.date, 'YYYY-MM-DD')));

          let workstation_booked_data_Points = [];
          let total_bookable_data_Points = [];
          let people_with_bookings_data_Points = [];
          let x_axis_points = [];
          let dataToPlot = [];

          for (let i = 0; i < data.length; i++) {
            workstation_booked_data_Points.push(data[i].totalBooked);
            total_bookable_data_Points.push(data[i].totalBookable);
            people_with_bookings_data_Points.push(data[i].totalPeople);
            x_axis_points.push(this.moment(data[i].date,'YYYY-MM-DD').format('MM-DD-YYYY'))
          }

          dataToPlot = [
            {
              name: "Wkstn Booked",
              type: "bar",
              data: workstation_booked_data_Points,
              itemStyle: {
                color: '#3888fa'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30,
                margin: 20,
              },
              smooth: true,
              barGap: 0,
              animationDuration: 1000,
              animationEasing: 'cubicInOut',
              label: {
                show: true,
                position: 'inside',
                verticalAlign: 'middle',
                align: 'middle',
                color: '#fff',
                fontSize: 13,
                fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
                rotate: 90,
                formatter: (d: any) => {
                  return d.value || '';
                }
              }
            },
            {
              name: "Total Bookable Wkstn",
              type: "bar",
              data: total_bookable_data_Points,
              smooth: true,
              itemStyle: {
                color: '#FF005A'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30
              },
              animationDuration: 1000,
              animationEasing: 'quadraticOut',
              label: {
                show: true,
                position: 'inside',
                verticalAlign: 'middle',
                align: 'middle',
                color: '#fff',
                fontSize: 13,
                fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
                rotate: 90,
                formatter: (d: any) => {
                  return d.value || '';
                }
              }
            },
            {
              name: "People With Bookings",
              type: "bar",
              data: people_with_bookings_data_Points,
              smooth: true,
              visible: false,
              itemStyle: {
                color: '#7DC570'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30
              },
              animationDuration: 1000,
              animationEasing: 'quadraticOut',
              label: {
                show: true,
                position: 'inside',
                verticalAlign: 'middle',
                align: 'middle',
                color: '#333',
                fontSize: 13,
                fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
                rotate: 90,
                formatter: (d: any) => {
                  return d.value || '';
                }
              }
            }
          ];

          this.workstationChartSettings.series = dataToPlot
          this.workstationChartSettings.xAxis.data = x_axis_points;
          this.workStationChart.next(this.workstationChartSettings);
          this.isResponseLoading.next(false);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
          }
        }
      }));
  }

  async getBookingsByHoursChart(sTime, eTime) {

    let url: string = `report-hoteling-analysis/booking-by-hours?startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')
      }&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')
      }&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
        '&weekdays[]='
      )}&floorIds[]=${this.selectedFloors.join('&floorIds[]=')}`;

    url += '&interval=' + this.interval;

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data: any = Object.values(res.data);
          
          data.sort((a, b) => this.moment(a.date, 'YYYY-MM-DD').diff(this.moment(b.date, 'YYYY-MM-DD')));

          let hours_booked_data_Points = [];
          let hours_used_data_Points = [];
          let hours_used_withOut_booking_data_Points = [];
          let x_axis_points = [];
          let dataToPlot = [];

          for (let i = 0; i < data.length; i++) {
            hours_booked_data_Points.push(
              data[i].totalBookedTime ? parseFloat((data[i].totalBookedTime / 60).toFixed(1)) : 0);
            hours_used_data_Points.push(
              data[i].totalUsedTime ? parseFloat((data[i].totalUsedTime / 60).toFixed(1)) : 0);
            hours_used_withOut_booking_data_Points.push(
              data[i].totalUsedTimeWithoutBooking ? parseFloat((data[i].totalUsedTimeWithoutBooking / 60).toFixed(1)) : 0);

            x_axis_points.push(this.moment(data[i].date,'YYYY-MM-DD').format('MM-DD-YYYY'))
          }
          // ["Hours Booked", "Hours Used (requires sensors)", "Hours Used Without Booking(requires sensors)"]

          dataToPlot = [
            {
              name: "Hours Booked",
              type: "bar",
              data: hours_booked_data_Points,
              itemStyle: {
                color: '#3888fa'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30,
                margin: 20,
              },
              smooth: true,
              barGap: 0,
              animationDuration: 1000,
              animationEasing: 'cubicInOut',
              label: {
                show: true,
                position: 'inside',
                verticalAlign: 'middle',
                align: 'middle',
                color: '#fff',
                fontSize: 13,
                fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
                rotate: 90,
                formatter: (d: any) => {
                  return d.value || '';
                }
              }
            },
            {
              name: "Hours Used (requires sensors)",
              type: "bar",
              data: hours_used_data_Points,
              smooth: true,
              itemStyle: {
                color: '#FF005A'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30
              },
              animationDuration: 1000,
              animationEasing: 'quadraticOut',
              label: {
                show: true,
                position: 'inside',
                verticalAlign: 'middle',
                align: 'middle',
                color: '#fff',
                fontSize: 13,
                fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
                rotate: 90,
                formatter: (d: any) => {
                  return d.value || '';
                }
              }
            },
            {
              name: "Hours Used Without Booking (requires sensors)",
              type: "bar",
              data: hours_used_withOut_booking_data_Points,
              smooth: true,
              visible: false,
              itemStyle: {
                color: '#7DC570'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30
              },
              animationDuration: 1000,
              animationEasing: 'quadraticOut',
              label: {
                show: true,
                position: 'inside',
                verticalAlign: 'middle',
                align: 'middle',
                color: '#333',
                fontSize: 13,
                fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
                rotate: 90,
                formatter: (d: any) => {
                  return d.value || '';
                }
              }
            }
          ];
          this.bkngbyHoursChartSettings.series = dataToPlot
          this.bkngbyHoursChartSettings.xAxis.data = x_axis_points;
          this.bkngByHoursChart.next(this.bkngbyHoursChartSettings);
          this.isResponseLoading.next(false);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
          }
        }
      }));
  }

  async getDaysBookedInAdvanceChart(sTime, eTime) {

    let url: string = `report-hoteling-analysis/advance-booking?startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')
      }&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')
      }&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
        '&weekdays[]='
      )}&floorIds[]=${this.selectedFloors.join('&floorIds[]=')}`;

    url += '&interval=' + this.interval;

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data: any = Object.values(res.data);
          data.sort((a, b) => this.moment(a.date, 'YYYY-MM-DD').diff(this.moment(b.date, 'YYYY-MM-DD')));
          let o_days_data_Points = [];
          let o1_to_02_days_data_Points = [];
          let o3_to_04_days_data_Points = [];
          let o5_or_more_days_data_Points = [];
          let x_axis_points = [];
          let dataToPlot = [];

          for (let i = 0; i < data.length; i++) {
            o_days_data_Points.push(
              data[i]["0"]
            );
            o1_to_02_days_data_Points.push(
              data[i]["1_2"]
            );
            o3_to_04_days_data_Points.push(
              data[i]["3_4"]
            );
            o5_or_more_days_data_Points.push(
              data[i]["5+"]
            );
            x_axis_points.push(this.moment(data[i].date).format('MM-DD-YYYY'))

          }

          dataToPlot = [
            {
              name: "0 days",
              type: "line",
              data: o_days_data_Points,
              itemStyle: {
                color: '#35c9cb'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30
              },
              smooth: false,
              barGap: 0,
              animationDuration: 1000,
              animationEasing: 'cubicInOut',
            },

            {
              name: "1-2 days",
              type: "line",
              data: o1_to_02_days_data_Points,
              smooth: false,
              itemStyle: {
                color: '#b9a6df'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30
              },
              animationDuration: 1000,
              animationEasing: 'quadraticOut',
            },
            {
              name: "3-4 days",
              type: "line",
              data: o3_to_04_days_data_Points,
              smooth: false,
              visible: false,
              itemStyle: {
                color: '#6cb9f0'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30
              },
              animationDuration: 1000,
              animationEasing: 'quadraticOut',
            },
            {
              name: "5 or more days",
              type: "line",
              data: o5_or_more_days_data_Points,
              smooth: false,
              visible: false,
              itemStyle: {
                color: '#f3bb88'
              },
              lineStyle: {
                width: 2
              },
              axisLabel: {
                rotate: 30
              },
              animationDuration: 1000,
              animationEasing: 'quadraticOut',
            }
          ];
          let xAxisName = this.interval == 'week' ? 'Week of' : '';
          if (this.interval == 'hour' && this.bkngInAdvanceChartSettings.series.length > 0 && this.bkngInAdvanceChartSettings.series[0].data.length > 0) {
            xAxisName = 'Hour of ' + this.moment(this.bkngInAdvanceChartSettings.series[0].data[0][0]).format('MM-DD-YYYY');
          }
          this.bkngInAdvanceChartSettings.xAxis.name = xAxisName
          this.bkngInAdvanceChartSettings.series = dataToPlot
          this.bkngInAdvanceChartSettings.xAxis.data = x_axis_points;
          this.bkngInAdvanceChart.next(this.bkngInAdvanceChartSettings);
          this.isResponseLoading.next(false);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
          }

        }
      }));
  }

  countDays(dateStart, dateEnd) {
    let count = 0;
    dateStart = this.moment(dateStart).startOf('day');
    dateEnd = this.moment(dateEnd).startOf('day');
    for (let m = dateStart; dateEnd.diff(m, 'days') >= 0; m.add(1, 'days')) {
      const weekday = this.weekdayList.find(day => day.label == m.format('ddd')).value;
      if (this.weekdays.includes(weekday)) {
        count++;
      }
    }
    return count;
  }

  getBookableHours(dateStr, areaCount) {
    let hrsPerday = this.moment(this.endTime, 'hh:mm a').diff(this.moment(this.startTime, 'hh:mm a'), 'minutes') / 60;
    if (this.interval == 'day') {
      return hrsPerday * parseInt(areaCount);
    } else if (this.interval == 'week') {
      const m = this.moment(dateStr, 'YYYY-MM-DD').startOf('day');
      let daysCount = this.countDays(this.momentMax([this.moment(m), this.moment(this.dateRange.from)]), this.momentMin([m.clone().endOf('week'), this.moment(this.dateRange.to)]));
      daysCount = Math.min(daysCount, 7);
      return daysCount * hrsPerday * parseInt(areaCount);
    } else if (this.interval == 'month') {
      const m = this.moment(dateStr, 'YYYY-MM-DD').startOf('day');
      let daysCount = this.countDays(this.moment(m), this.momentMin([m.clone().endOf('month'), this.moment(this.dateRange.to)]));
      daysCount = Math.min(daysCount, m.daysInMonth());
      return daysCount * hrsPerday * parseInt(areaCount);
    }
  }

  async getWBShowFloorTblData(sTime, eTime) {
    this.isLoadingwBkngFloorTblData.next(true);
    let url: string = `report-hoteling-analysis/booking-details?startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')
      }&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')
      }&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
        '&weekdays[]='
      )}&floorIds[]=${this.selectedFloors.join('&floorIds[]=')} `;

    url += '&interval=' + this.interval
    url += '&groupBy=FloorId&pageSize=0';

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items;
          let responseData = [];
          for (let i = 0; i < data.length; i++) {

            let hoursBooked = parseFloat((data[i].totalBookedTime / 60).toFixed(1));

            responseData.push({
              'date': data[i].date,
              'building': this.buildingName,
              'floor': data[i].floorName,
              'hrsBooked': data[i].totalBookedTime ? parseFloat((data[i].totalBookedTime / 60).toFixed(1)) : 0,
              'hrsUsed': data[i].hoursUsed,
              'timeUsed': parseFloat((data[i].hoursUsed / hoursBooked * 100).toFixed(1)),
              'totalBookableHrs': this.getBookableHours(data[i].date, data[i].bookableWkstnCount),
              'wkstnBooked': data[i].workstationBooked,
              'totalWkstn': data[i].bookableWkstnCount,
              'bookedSameDay': data[i].bookedSameDay,
              'bookedinAdvance': data[i].bookedInAdvance,
              'sort': 1
            });
          }

          let sorted_data = responseData.sort((a, b) => {
            let a_date
            let b_date
            if (this.interval == 'week') {
              a_date = this.moment(a.date).startOf('week').toDate()
              b_date = this.moment(b.date).startOf('week').toDate()
            }
            if (this.interval == 'day') {
              a_date = this.moment(a.date).toDate()
              b_date = this.moment(b.date).toDate()
            }
            if (this.interval == 'month') {
              a_date = this.moment(a.date).startOf("month").toDate();
              b_date = this.moment(b.date).startOf("month").toDate();
            }
            if (a_date > b_date) return 1;
            if (a_date < b_date) return -1;
            if (a.building.localeCompare(b.building) === 1) return 1;
            if (a.building.localeCompare(b.building) === -1) return -1;
            if (a.floor.localeCompare(b.floor) === 1) return 1;
            if (a.floor.localeCompare(b.floor) === -1) return -1;
            return 0;

          })
          this.wBkngFloorTblData.next(sorted_data);
          this.isLoadingwBkngFloorTblData.next(false);
          this.isResponseLoading.next(false);

        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              this.isLoadingwBkngFloorTblData.next(false);
              break;
          }
        }
      }));
  }

  async getWBShowAreaTblData(sTime, eTime) {

    this.isLoadingwBkngAreaTblData.next(true);
    let url: string = `report-hoteling-analysis/booking-details?startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')
      }&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')
      }&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
        '&weekdays[]='
      )}&floorIds[]=${this.selectedFloors.join('&floorIds[]=')}`;

    url += '&interval=' + this.interval;
    url += '&groupBy=AreaId&pageSize=0';

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items;
          let responseData = [];

          for (let i = 0; i < data.length; i++) {
            let hoursBooked = parseFloat((data[i].totalBookedTime / 60).toFixed(1))
            let amenities
            if (data[i].amenities.length > 0) {
              amenities = data[i].amenities.map((a) => a.Name)
            }
            responseData.push({
              'date': data[i].date,
              'building': this.buildingName,
              'floor': data[i].floorName,
              'areaName': data[i].areaName,
              'hrsBooked': hoursBooked,
              'hrsUsed': data[i].hoursUsed ? data[i].hoursUsed : 0,
              'timeUsed': parseFloat((data[i].hoursUsed / hoursBooked * 100).toFixed(1)),
              'amenities': data[i].amenities.length > 0 ? amenities.join(', ') : '',
              'sort': 1
            });
          }

          let sorted_array = responseData.sort((a, b) => {
            let a_date
            let b_date
            if (this.interval == 'week') {
              a_date = this.moment(a.date).startOf('week').toDate()
              b_date = this.moment(b.date).startOf('week').toDate()
            }
            if (this.interval == 'day') {
              a_date = this.moment(a.date).toDate()
              b_date = this.moment(b.date).toDate()
            }
            if (this.interval == 'month') {
              a_date = this.moment(a.date).startOf('month').toDate()
              b_date = this.moment(b.date).startOf('month').toDate()
            }

            if (a_date > b_date) return 1;
            if (a_date < b_date) return -1;
            if (a.building.localeCompare(b.building) === 1) return 1;
            if (a.building.localeCompare(b.building) === -1) return -1;
            if (a.floor.localeCompare(b.floor) === 1) return 1;
            if (a.floor.localeCompare(b.floor) === -1) return -1;
            if (a.areaName.localeCompare(b.areaName) === 1) return 1;
            if (a.areaName.localeCompare(b.areaName) === -1) return -1;
            return 0;

          })

          this.wBkngAreaTblData.next(sorted_array);
          this.isLoadingwBkngAreaTblData.next(false);
          this.isResponseLoading.next(false);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              this.isLoadingwBkngAreaTblData.next(false);
              break;
          }
        }
      }));
  }

  async getWOBShowFloorTblData(sTime, eTime) {
    this.isLoadingwoBkngFloorTblData.next(true);
    let url: string = `report-hoteling-analysis/work-station-without-booking?startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')
      }&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')
      }&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
        '&weekdays[]='
      )}&FloorIds[]=${this.selectedFloors.join('&FloorIds[]=')}`;

    url += '&interval=' + this.interval;
    url += '&groupBy=FloorId&pageSize=0';

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items;
          let responseData = [];

          for (let i = 0; i < data.length; i++) {
            // change me
            responseData.push({
              'date': data[i].date,
              'building': this.buildingName,
              'floor': data[i].floorName,
              'hrsBooked': 0,
              'hrsUsed': parseFloat((data[i].totalUsedTimeWithoutBooking / 60).toFixed(1)),
              'timeUsed': 0,
              'sort': 1
            });
          }

          let sorted_data = responseData.sort((a, b) => {
            let a_date
            let b_date
            if (this.interval == 'week') {
              a_date = this.moment(a.date).startOf('week').toDate()
              b_date = this.moment(b.date).startOf('week').toDate()
            }
            if (this.interval == 'day' || this.interval == 'month') {
              a_date = this.moment(a.date).toDate()
              b_date = this.moment(b.date).toDate()
            }
            if (this.interval == 'month') {
              a_date = this.moment(a.date).startOf('month').toDate()
              b_date = this.moment(b.date).startOf('month').toDate()
            }
            if (a_date > b_date) return 1;
            if (a_date < b_date) return -1;
            if (a.building.localeCompare(b.building) === 1) return 1;
            if (a.building.localeCompare(b.building) === -1) return -1;
            if (a.floor.localeCompare(b.floor) === 1) return 1;
            if (a.floor.localeCompare(b.floor) === -1) return -1;
            // if(a.areaName.localeCompare(b.areaName) === 1) return 1;
            // if(a.areaName.localeCompare(b.areaName) === -1) return -1;
            return 0;
          })

          this.woBkngFloorTblData.next(sorted_data);
          this.isLoadingwoBkngFloorTblData.next(false);
          this.isResponseLoading.next(false);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              this.isLoadingwoBkngFloorTblData.next(false);
              break;
            default:
              this.toast.presentToast(
                'Errors.issue-connecting-to-server',
                4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              this.isLoadingwoBkngFloorTblData.next(false);
              break;
          }
        }
      }));
  }

  async getWOBShowAreaTblData(sTime, eTime) {
    this.isLoadingwoBkngAreaTblData.next(true);
    let url: string = `report-hoteling-analysis/work-station-without-booking?startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')
      }&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')
      }&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
        '&weekdays[]='
      )}&FloorIds[]=${this.selectedFloors.join('&FloorIds[]=')}`;

    url += '&interval=' + this.interval;
    url += '&groupBy=AreaId&pageSize=0';

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.items;
          let responseData = [];

          for (let i = 0; i < data.length; i++) {
            responseData.push({
              'date': data[i].date,
              'building': this.buildingName,
              'floor': data[i].floorName,
              'areaName': data[i].areaName,
              'hrsBooked': 0,
              'hrsUsed': data[i].totalUsedTimeWithoutBooking ? parseFloat((data[i].totalUsedTimeWithoutBooking / 60).toFixed(1)) : 0,
              'timeUsed': 0,
              'sort': 1
            });
          }

          let sorted_data = responseData.sort((a, b) => {
            let a_date
            let b_date
            if (this.interval == 'week') {
              a_date = this.moment(a.date).startOf('week').toDate()
              b_date = this.moment(b.date).startOf('week').toDate()
            }
            if (this.interval == 'day' || this.interval == 'month') {
              a_date = this.moment(a.date).toDate()
              b_date = this.moment(b.date).toDate()
            }
            if (this.interval == 'month') {
              a_date = this.moment(a.date).startOf('month').toDate()
              b_date = this.moment(b.date).startOf('month').toDate()
            }
            if (a_date > b_date) return 1;
            if (a_date < b_date) return -1;
            if (a.building.localeCompare(b.building) === 1) return 1;
            if (a.building.localeCompare(b.building) === -1) return -1;
            if (a.floor.localeCompare(b.floor) === 1) return 1;
            if (a.floor.localeCompare(b.floor) === -1) return -1;
            if (a.areaName.localeCompare(b.areaName) === 1) return 1;
            if (a.areaName.localeCompare(b.areaName) === -1) return -1;
            return 0;
          });

          this.woBkngAreaTblData.next(sorted_data);
          this.isResponseLoading.next(false);
          this.isLoadingwoBkngAreaTblData.next(false);
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              break;
            default:
              this.toast.presentToast(
                'Errors.issue-connecting-to-server',
                4000);
              this.isLoading.next(false);
              this.isResponseLoading.next(false)
              this.isLoadingwoBkngAreaTblData.next(false);
              break;
          }
        }
      }));
  }

  async onSearchButtonClick() {
    this.isResponseLoading.next(true);
    this.wBkngAreaTblData.next(null)
    this.wBkngFloorTblData.next(null)
    this.woBkngAreaTblData.next(null)
    this.woBkngFloorTblData.next(null)
    let sTime = this.moment(this.startTime, 'hh:mm A').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm A').format('hh:mm A');

    this.getBookingsByWorkstationChart(sTime, eTime);
    this.getBookingsByHoursChart(sTime, eTime);
    this.getDaysBookedInAdvanceChart(sTime, eTime);
    this.getWBShowFloorTblData(sTime, eTime);
    this.getWBShowAreaTblData(sTime, eTime);
    this.getWOBShowFloorTblData(sTime, eTime);
    this.getWOBShowAreaTblData(sTime, eTime);
    this.selectedLocationObj = this.assets.locations.find(
      (val) => val.locationId === this.location
    );
    this.selectedBuildingObj = this.assets.buildings.find(
      (val) => val.buildingId === this.selectedBuilding
    );
    this.storage.saveReportsWeekdays(this.weekdays)
    this.storage.saveReportsData({ location: this.selectedLocationObj, building: this.selectedBuildingObj });
  }
  //#endregion : functions

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isResponseLoading$(): Observable<boolean> {
    return this.isResponseLoading.asObservable();
  }

  public get workStationChart$(): Observable<any> {
    return this.workStationChart.asObservable();
  }

  public get bkngByHoursChart$(): Observable<any> {
    return this.bkngByHoursChart.asObservable();
  }

  public get bkngInAdvanceChart$(): Observable<any> {
    return this.bkngInAdvanceChart.asObservable();
  }

  public get wBkngFloorTblData$(): Observable<any> {
    return this.wBkngFloorTblData.asObservable();
  }

  public get isLoadingwBkngFloorTblData$(): Observable<any> {
    return this.isLoadingwBkngFloorTblData.asObservable();
  }

  public get wBkngAreaTblData$(): Observable<any> {
    return this.wBkngAreaTblData.asObservable();
  }

  public get isLoadingwBkngAreaTblData$(): Observable<any> {
    return this.isLoadingwBkngAreaTblData.asObservable();
  }

  public get woBkngFloorTblData$(): Observable<any> {
    return this.woBkngFloorTblData.asObservable();
  }

  public get isLoadingwoBkngFloorTblData$(): Observable<any> {
    return this.isLoadingwoBkngFloorTblData.asObservable();
  }

  public get woBkngAreaTblData$(): Observable<any> {
    return this.woBkngAreaTblData.asObservable();
  }

  public get isLoadingwoBkngAreaTblData$(): Observable<any> {
    return this.isLoadingwoBkngAreaTblData.asObservable();
  }
  //#endregion Observable Getters
}