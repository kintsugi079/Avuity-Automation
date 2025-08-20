import { Injectable, Injector } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { BehaviorSubject, Observable, Subject, take } from 'rxjs';
import { BaseReportBll } from '../base.report.bll';
import { sensorAssets } from './area-performance.model';

@Injectable()
export class AreaPerformanceBll extends BaseReportBll {

  form;
  areaFound: boolean = true
  areaCategoryName
  selectedLocation;
  selectedBuilding;
  locationName
  buildingName
  floorName
  areaName
  areaTypeName
  areaList = []
  allAreas
  selectedArea = []
  showArea: boolean = false
  location: number;
  building: number;
  floor: number;
  allBuildings;
  allFloors;
  allLocations;
  allCategories = [];
  allAreaTypes = [];
  amenities;
  allAssets: any;
  assets = {
    locations: [],
    buildings: [],
    floors: [],
    neighborhoods: [],
    areaCategories: [],
    areaTypes: [],
    amenities: [],
    areas: []
  };
  mapFound: boolean;
  selectedFloor;
  selectedAreaTypes = [];
  selectedAmenities = [];
  selectedCategory = "0";
  heatMapdata: any[];
  loadmap: boolean = false;
  isLimitReached: boolean = false;
  interval
  labels: any = [];

  params = {
    location: "", building: "", floor: "", areaCategory: "0", floors: [], neighborhoods: [], amenities: [], areas: [],
    startTime: '08:00 AM', endTime: '05:00 PM', valRange: ''
  }
  dataSeries = 'Avg. Occupancy'
  areaData = []
  areaTableData = []
  selectedAreas = []
  preventAreaChange: boolean = false;

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isChartsLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private timeUsed = new Subject<any>();
  private avgOccupancy = new Subject<any>();
  private avgPeople = new Subject<any>();
  private areaPerformanceData = new Subject<any>();

  lineData = {
    type: 'line',
    label: '',
    data: null,
    fill: false,
    borderColor: 'rgba(1, 101, 195, 1)',
    backgroundColor: 'rgba(1, 101, 195, 1)'
  }

  constructor(injector: Injector, private popoverController: PopoverController) {
    super(injector);
  }

  onSearchButtonClick(interval): void {

    this.interval = interval
    this.isChartsLoading.next(true)
    let sTime = this.moment(this.startTime, 'hh:mm A').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm A').format('hh:mm A');

    let url: string = `report-area-performance?startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join('&weekdays[]=')}`;
    if (this.selectedAreas) {
      url += '&ars='
      for (let index = 0; index < this.selectedAreas.length; index++) {
        if (index == this.selectedAreas.length - 1) {
          url += this.selectedAreas[index].areaId
        }
        else {
          url += this.selectedAreas[index].areaId + ','
        }
      }
    }
    url += '&interval=' + this.interval
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        let data = res.data;
        this.initializeCharts(data);
        this.storage.saveReportsWeekdays(this.weekdays)
        this.storage.saveReportsData({ location: this.selectedLocation, building: this.selectedBuilding });
        this.isChartsLoading.next(false)

      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            this.isChartsLoading.next(false)
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            this.isChartsLoading.next(false)
            break;
        }
      }));
  }

  private initializeCharts(data: any): void {
    let tableData = []
    let timeUsedData = {
      series: [],
      legend: [],
      colors: []
    }
    let avgOccupancyData = {
      series: [],
      legend: [],
      colors: []
    }
    let avgPeopleData = {
      series: [],
      legend: [],
      colors: []
    }
    let maxPeopleData = {
      series: [],
      legend: [],
      colors: []
    }
    let colors = ['#00C0C1', '#B098D6', '#43A8E8', '#FFB07A', '#ae1029', '#0065c2', '#26c238', '#9876aa', '#fb8649', '#57904b', '#d35b5c'];

    this.selectedAreas.forEach((areaDetail, i) => {
      let name = areaDetail.buildingName + '>' + areaDetail.floorName + '>' + areaDetail.areaName;

      timeUsedData.legend.push(name);
      timeUsedData.series.push({ name: name, type: 'line', itemStyle: { color: colors[i] }, smooth: false, data: [] });
      timeUsedData.colors.push(colors[i]);

      avgOccupancyData.legend.push(name);
      avgOccupancyData.series.push({ name: name, type: 'line', itemStyle: { color: colors[i] }, smooth: false, data: [] });
      avgOccupancyData.colors.push(colors[i]);

      avgPeopleData.legend.push(name + '(Avg.)');
      avgPeopleData.series.push({ name: name + '(Avg.)', type: 'line', itemStyle: { color: colors[i] }, smooth: false, data: [] });
      avgPeopleData.colors.push(colors[i]);

      maxPeopleData.legend.push(name + '(Max.)');
      maxPeopleData.series.push({ name: name + '(Max.)', type: 'line', itemStyle: { color: colors[i] }, lineStyle: { type: 'dashed' }, smooth: false, data: [] });
      maxPeopleData.colors.push(colors[i]);
    });

    data.forEach((dataPoint) => {
      //let areaCategory = this.assets.areaCategories.find(element => element.AreaCategoryId == dataPoint.AreaCategoryId);
      let areaDetail = this.selectedAreas.find(element => element.areaId == dataPoint.AreaId);

      let timeUsed = Math.ceil(dataPoint.avgUtilization);
      let avgPeople = dataPoint.avgPeople ? parseFloat(dataPoint.avgPeople).toFixed(1) : 0;
      let avgCapacity = dataPoint.avgCapacity ? parseFloat(dataPoint.avgCapacity).toFixed(1) : 0;
      let avg = Number(avgPeople) / Number(avgCapacity) * 100
      let avgOccupancy = avgPeople && avgCapacity ? parseFloat(avg.toString()).toFixed(1) : 0;
      let maxPeople = dataPoint.maxPeople ? dataPoint.maxPeople : 0;
      //let totalCapacity = dataPoint.totalCapacity?parseFloat(dataPoint.totalCapacity).toFixed(0):0;
      let name = areaDetail.buildingName + '>' + areaDetail.floorName + '>' + areaDetail.areaName;
      let index = timeUsedData.legend.findIndex(item => item == name);
      let cat = this.getAxisCategory(dataPoint.startTs);

      timeUsedData.series[index].data.push([cat, timeUsed]);
      avgOccupancyData.series[index].data.push([cat, avgOccupancy]);
      avgPeopleData.series[index].data.push([cat, avgPeople]);
      maxPeopleData.series[index].data.push([cat, dataPoint.maxPeople]);
      //let amenity=this.areaName.amenities?this.areaName.amenities[0].Name:''
      tableData.push({
        interval: dataPoint.startTs, start: dataPoint.startTs, end: dataPoint.endTs, buildingName: areaDetail.buildingName, floor: areaDetail.floorName, areaName: areaDetail.areaName,
        areaType: areaDetail.areaTypeName, timeUsed: timeUsed, avgOccupancy: avgOccupancy, avgPeople: avgPeople, maxPeople: maxPeople, capacity: avgCapacity, amenities: areaDetail.amenities
      });
    });
    avgPeopleData.legend = [...avgPeopleData.legend, ...maxPeopleData.legend];
    avgPeopleData.series = [...avgPeopleData.series, ...maxPeopleData.series];
    avgPeopleData.colors = [...avgPeopleData.colors, ...maxPeopleData.colors];
    this.createTimeChart(timeUsedData);
    this.createOccupancyChart(avgOccupancyData);
    this.createPeopleChart(avgPeopleData);
    this.areaPerformanceData.next(tableData);
  }

  createTimeChart(timeUsedData) {
    let xAxisName = this.interval == 'week' ? 'Week of' : '';
    if (this.interval == 'hour' && timeUsedData.series.length > 0 && timeUsedData.series[0].data.length > 0) {
      xAxisName = 'Hour of ' + this.moment(timeUsedData.series[0].data[0][0]).format('MM-DD-YYYY');
    }
    let timeChart = {
      xAxis: {
        name: xAxisName,
        type: 'category',
        axisTick: { show: false },
        nameLocation: "middle",
        boundaryGap: false,
        nameGap: 93,
        nameTextStyle: {
          lineHeight: 56,
          verticalAlign: 'bottom',
          color: "#0e86c2",
          fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
          fontWeight: 'bold',
          fontSize: 12,
          padding: [20, 0, 0, 0]
        },
        axisLabel: {
          color: "#0e86c2",
          fontSize: 12,
          fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
          interval: 0,
          rotate: 60,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: (value) => {
            if (this.interval == 'hour') {
              return this.moment(value).format('hh:mmA');
            } else if (this.interval == 'day') {
              return this.moment(value).format('MM-DD-YYYY');
            } else if (this.interval == 'week') {
              var m = this.moment(value);
              return m.startOf('week').format('MM-DD-YY');
            } else if (this.interval == 'month') {
              return this.moment(value).format('MMM, YYYY');
            }

          }
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          interval: 0,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: (value) => {
            return value + '%';
          },
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        }
      },
      grid: {
        left: 35,
        right: 10,
        bottom: 20,
        top: 30 * Math.ceil(timeUsedData.legend.length / 4),
        containLabel: true
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
        formatter: (params) => {
          let tooltip = 'Date: ' + this.getTooltipFromInterval(params[0].value[0]) + '<br/>';
          params.forEach(param => {
            tooltip += '<span style="margin-right:5px;font-size:25px;color:' + param.color + '">\u25CF</span><strong>' + param.seriesName + ':</strong> ' + param.value[1] + '%<br/>';
          });
          return tooltip;
        },
        padding: [5, 10]
      },
      legend: {
        data: timeUsedData.legend
      },
      series: timeUsedData.series
    }
    this.timeUsed.next(timeChart);
  }

  createOccupancyChart(avgOccupancyData) {
    let xAxisName = this.interval == 'week' ? 'Week of' : '';
    if (this.interval == 'hour' && avgOccupancyData.series.length > 0 && avgOccupancyData.series[0].data.length > 0) {
      xAxisName = 'Hour of ' + this.moment(avgOccupancyData.series[0].data[0][0]).format('MM-DD-YYYY');
    }
    let occupancyChart = {
      xAxis: {
        name: xAxisName,
        type: 'category',
        axisTick: { show: false },
        nameLocation: "middle",
        boundaryGap: false,
        nameGap: 93,
        nameTextStyle: {
          lineHeight: 56,
          color: "#0e86c2",
          verticalAlign: 'bottom',
          fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
          fontWeight: 'bold',
          fontSize: 12,
          padding: [20, 0, 0, 0]
        },
        axisLabel: {
          color: "#0e86c2",
          fontSize: 12,
          fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
          interval: 0,
          rotate: 60,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: (value) => {
            if (this.interval == 'hour') {
              return this.moment(value).format('hh:mmA');
            } else if (this.interval == 'day') {
              return this.moment(value).format('MM-DD-YYYY');
            } else if (this.interval == 'week') {
              var m = this.moment(value);
              return m.startOf('week').format('MM-DD-YY');
            } else if (this.interval == 'month') {
              return this.moment(value).format('MMM, YYYY');
            }

          }
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          interval: 0,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: (value) => {
            return value + '%';
          },
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        }
      },
      grid: {
        left: 35,
        right: 10,
        bottom: 20,
        top: 30 * Math.ceil(avgOccupancyData.legend.length / 4),
        containLabel: true
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
        formatter: (params) => {
          let tooltip = 'Date: ' + this.getTooltipFromInterval(params[0].value[0]) + '<br/>';
          params.forEach(param => {
            tooltip += '<span style="margin-right:5px;font-size:25px;color:' + param.color + '">\u25CF</span><strong>' + param.seriesName + ':</strong> ' + param.value[1] + '%<br/>';
          });
          return tooltip;
        },
        padding: [5, 10]
      },
      legend: {
        data: avgOccupancyData.legend
      },
      series: avgOccupancyData.series
    }
    this.avgOccupancy.next(occupancyChart);
  }

  createPeopleChart(avgPeopleData) {
    let xAxisName = this.interval == 'week' ? 'Week of' : '';
    if (this.interval == 'hour' && avgPeopleData.series.length > 0 && avgPeopleData.series[0].data.length > 0) {
      xAxisName = 'Hour of ' + this.moment(avgPeopleData.series[0].data[0][0]).format('MM-DD-YYYY');
    }
    let peopleChart = {
      xAxis: {
        name: xAxisName,
        type: 'category',
        axisTick: { show: false },
        nameLocation: "middle",
        boundaryGap: false,
        nameGap: 93,
        nameTextStyle: {
          color: "#0e86c2",
          lineHeight: 56,
          verticalAlign: 'bottom',
          fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
          fontWeight: 'bold',
          fontSize: 12,
          padding: [20, 0, 0, 0]
        },
        axisLabel: {
          fontSize: 12,
          color: "#0e86c2",
          fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
          interval: 0,
          rotate: 60,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: (value) => {
            if (this.interval == 'hour') {
              return this.moment(value).format('hh:mmA');
            } else if (this.interval == 'day') {
              return this.moment(value).format('MM-DD-YYYY');
            } else if (this.interval == 'week') {
              var m = this.moment(value);
              return m.startOf('week').format('MM-DD-YY');
            } else if (this.interval == 'month') {
              return this.moment(value).format('MMM, YYYY');
            }

          }
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        }
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          interval: 0,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: (value) => {
            return value;
          },
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        }
      },
      grid: {
        left: 35,
        right: 10,
        bottom: 20,
        top: 30 * Math.ceil(avgPeopleData.legend.length / 4),
        containLabel: true
      },
      tooltip: {
        trigger: 'axis',
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
        formatter: (params) => {
          let tooltip = 'Date: ' + this.getTooltipFromInterval(params[0].value[0]) + '<br/>';
          let areas = [];
          params.forEach((param, index) => {
            let areaName = param.seriesName.replace('(Max.)', '').replace('(Avg.)', '');
            if (!areas.find(item => item.name == areaName)) {
              let max = params.find(item => item.seriesName == areaName + '(Max.)');
              let avg = params.find(item => item.seriesName == areaName + '(Avg.)');
              areas.push({ color: param.color, name: areaName, max: max ? 'Max.: ' + max.value[1] : '', avg: avg ? 'Avg.: ' + avg.value[1] : '' })
            }
          });
          areas.forEach((area, index) => {
            tooltip += '<span style="margin-right:5px;font-size:25px;color:' + area.color + '">\u25CF</span><strong>' + area.name
              + ' - </strong>' + area.avg + ' ' + area.max + '<br/>';
          });
          return tooltip;
        },
        padding: [5, 10]
      },
      legend: {
        data: avgPeopleData.legend
      },
      series: avgPeopleData.series
    }
    this.avgPeople.next(peopleChart);
  }

  getTooltipFromInterval(value) {
    if (this.interval == 'hour') {
      var m = this.moment(value);
      return m.format('MM-DD-YYYY hh:mma') + ' - ' + m.add(1, 'hours').format('hh:mma');
    } else if (this.interval == 'day') {
      return this.moment(value).format('MM-DD-YYYY');
    } else if (this.interval == 'week') {
      var m = this.moment(value);
      return m.startOf('week').format('MM-DD-YY');
    } else if (this.interval == 'month') {
      return this.moment(value).format('MMM, YYYY');
    }
  }

  getAxisCategory(value) {
    if (this.interval == 'week') {
      var m = this.moment(value);
      return m.startOf('week').format('MM-DD-YY');
    } else if (this.interval == 'month') {
      return this.moment(value).format('MMM, YYYY');
    } else {
      return value;
    }
  }

  public async getSensorAssets(apForm) {

    this.isLoading.next(true)
    this.form = apForm
    return new Promise(async (resolve, reject) => {
      let url: string = `assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0&only_xovis_sensor=0`;
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe((res: sensorAssets) => {
          if (this.isDestroyed) {
            return;
          }
          let assets = { locations: [], buildings: [], floors: [] };
          this.allAssets = res;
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

          this.allBuildings = assets.buildings;
          this.allFloors = assets.floors;
          this.allLocations = assets.locations;
          //this.assets = this.filterByAllowedFloors(assets);
          this.showArea = false

          if (this.location) {
            assets.buildings = assets.buildings.filter((building) => { return (building.locationId === this.location) });
          }
          if (this.building) {
            assets.floors = assets.floors.filter((floor) => { return (floor.buildingId === this.building) });
          }
          this.assets.locations = assets.locations
          this.assets.buildings = assets.buildings;
          this.assets.floors = assets.floors;

          if (this.assets.floors)
            resolve(true)

        }, (error) => {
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
        }));
      this.isLoading.next(false)
    })
  }

  onLocationChanged(event) {
    //this.isLoading.next(true)
    this.assets.floors = [];
    this.assets.areaCategories = [];
    this.assets.areas = [];

    this.location = event.detail.value;
    this.selectedLocation = this.location;
    this.assets.locations?.forEach(loc => {
      if (loc.locationId === this.location) {
        this.selectedLocation = loc;
      }
    });
    this.building = null;
    this.selectedBuilding = null;
    this.form.controls['buildingId'].setValue(this.building);
    if (this.location) {
      this.params.location = ''
      for (let i = 0; i < this.assets.locations.length; i++) {
        if (this.location == this.assets.locations[i].locationId) {
          this.params.location = this.assets.locations[i].locationId
          this.locationName = this.assets.locations[i].locationName
        }
      }
    }

    if (this.allBuildings) {
      this.showArea = false
      this.assets.buildings = this.allBuildings.filter((val) => val.locationId === this.location);
      this.building = null;
      this.floor = null;
    }
    //this.isLoading.next(false)

    if (!this.selectedLocation) this.selectedLocation = null;

    this.selectedArea = []

  }

  onBuildingsChanged(event) {
    this.assets.areaTypes = [];
    this.assets.areas = [];
    //this.isLoading.next(true)
    this.building = event.detail.value;
    this.selectedBuilding = this.building;
    this.assets.buildings?.forEach((building) => {
      if (building.buildingId === this.building) {
        this.selectedBuilding = building;
      }
    });
    if (this.allFloors) {
      this.showArea = false
      this.selectedFloor = null
      this.assets.floors = this.allFloors.filter((floor) => { return (floor.buildingId === this.building) });
      this.floor = null;
      if (this.building) {
        this.params.building = ''
        this.assets.buildings.forEach(building => {
          if (this.building == building.buildingId) {
            this.params.building = building.buildingId
            this.buildingName = building.buildingName
          }
        });
      }
    }
    //this.isLoading.next(false)
    this.selectedArea = []

  }

  async onFloorsSelected() {
    this.preventAreaChange = false;
    this.assets.areaTypes = [];
    this.assets.areaCategories = [];
    this.assets.areas = [];

    if (this.selectedFloor) {
      this.params.floor = ''
      this.assets.floors.forEach(floor => {
        if (this.selectedFloor == floor.floorId) {
          this.params.floor = floor.floorId
          this.floorName = floor.floorName
        }
      });
    }
    this.showArea = false
    this.params.floor = this.selectedFloor
    this.isLoading.next(true)

    let url_areaTypes = `assets/area-types-v2?floorIds[]=${this.selectedFloor}&with_line_counter_sensor=0`;
    this.addSubscription(this.api.get(url_areaTypes)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (res.statusCode == 200) {
          this.assets.areaTypes = res.data;
          this.allAreaTypes = this.assets.areaTypes;
        }
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            //this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            //this.isLoading.next(false);
            break;
        }
      }));

    let url_category: string = `assets/area-categories-v2?floorIds[]=${this.selectedFloor}&include_capacity=1`;
    this.addSubscription(this.api.get(url_category)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        this.assets.areaCategories = res.items;
        this.assets.areaCategories.unshift({ AreaCategoryId: "0", categoryName: "All Area Categories" });
        this.allCategories = this.assets.areaCategories;
        this.preventAreaChange = false;
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            //this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            //this.isLoading.next(false);
            break;
        }
      }));

    this.params.areas = [];
    this.selectedCategory = '0'
    this.params.areaCategory = "0";
    this.selectedArea = []
    let url_area = `assets/get-areas?floorId=${this.selectedFloor}&with_sensor=1&with_line_counter_sensor=0&with_amenities=1&with_sensor_list=0`;
    this.addSubscription(this.api.get(url_area)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        this.assets.areas = res.items;
        this.assets.areas.sort((a, b) => { return a.name > b.name ? 1 : -1; });
        this.assets = { ...this.assets };
        this.allAreas = this.assets.areas;
        this.areaList = this.assets.areas
        if (this.selectedAreas) {
          this.selectedAreas.forEach((area) => {
            let preselect = this.areaList.find(a => a.id == area.areaId)
            if (preselect) {
              this.selectedArea.push(area.areaId)
            }
          })
        }
        this.isLoading.next(false)
        if (res.items.length > 0) {
          this.showArea = true
        }
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            //this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            break;
        }
        this.isLoading.next(false)
      }));
    this.selectedCategory = "0"
  }

  async onAreaCategorySelected() {
    //this.isLoading.next(true)
    this.preventAreaChange = true
    this.selectedArea = []
    this.areaList = []
    if (this.selectedCategory == '0') {
      this.areaList = [...this.assets.areas];
      if (this.selectedAreas) {
        this.selectedAreas.forEach((area) => {
          let preselect = this.areaList.find(a => a.id == area.areaId)
          if (preselect) {
            this.selectedArea.push(area.areaId)
          }
        })
      }
    } else {
      let areas = [];
      this.assets.areaCategories.forEach((category) => {
        if (category.AreaCategoryId == this.selectedCategory) {
          this.params.areaCategory = category
        }
      })
      this.assets.areas.forEach((item) => {
        if (item.areaCatId == this.selectedCategory) {
          areas.push(item);
        }
      })
      this.areaList = areas;
      if (this.selectedAreas) {
        this.selectedAreas.forEach((area) => {
          let preselect = this.areaList.find(a => a.id == area.areaId)
          if (preselect) {
            this.selectedArea.push(area.areaId)
          }
        })
      }
    }
  }

  async onAreaSelected() {
    if (!this.preventAreaChange) {
      if (this.selectedAreas.length < 10) {
        if (this.selectedCategory !== '0') {
          this.selectedAreas = this.selectedAreas.filter(el => !this.areaList.includes((ar) => { ar.id === el.areaId }));
        } else {
          this.selectedAreas = this.selectedAreas.filter(el => el.floorId != this.params.floor);
        }
        let selectedAreas = []
        this.selectedArea.forEach((areaId) => {
          let buildingName = this.assets?.buildings.find(element => element.buildingId == this.params.building)?.buildingName;
          let floorName = this.assets?.floors.find(element => element.floorId == this.params.floor)?.floorName;
          let area = (this.areaList || this.assets?.areas).find(element => element.id == areaId);
          let areaTypeName = (this.assets?.areaTypes.find(element => element.AreaTypeId == area.areaTypeId) || {}).AreaTypeName;
          selectedAreas.push({
            areaId: areaId,
            areaName: area.name,
            areaTypeName: areaTypeName,
            floorId: this.params.floor,
            floorName: floorName,
            buildingName: buildingName,
            amenities: area.amenities.map(am => { return am.Name }).join(',')
          });
        })
        this.selectedAreas = this.selectedAreas.concat(selectedAreas);
        this.selectedAreas = this.selectedAreas.filter((thing, index) => {
          const _thing = JSON.stringify(thing);
          return (
            index ===
            this.selectedAreas.findIndex((obj) => {
              return JSON.stringify(obj) === _thing;
            })
          );
        });
      }
      else {
        let a = this.selectedArea.filter(el => this.selectedAreas.find((a) => a.areaId == el));
        this.preventAreaChange = true;
        this.selectedArea = a
        this.toast.presentToast('You can select maximum 10 Areas', 2000, 'warn');
        const popover = this.popoverController.getTop();
        if (popover) (await popover).dismiss();
        return;
      }
    } else {
      this.preventAreaChange = false
    }
  }

  removeSelectedArea(area) {
    this.selectedArea = this.selectedArea.filter(el => el != area.areaId);
    this.selectedAreas = this.selectedAreas.filter(el => el.areaId != area.areaId);
    this.params.areas = this.params.areas.filter(el => el != area.areaId);
  }

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isChartsLoading$(): Observable<boolean> {
    return this.isChartsLoading.asObservable();
  }

  public get timeUsed$(): Observable<any> {
    return this.timeUsed.asObservable();
  }

  public get avgOccupancy$(): Observable<any> {
    return this.avgOccupancy.asObservable();
  }

  public get avgPeople$(): Observable<any> {
    return this.avgPeople.asObservable();
  }

  public get areaPerformanceData$(): Observable<any> {
    return this.areaPerformanceData.asObservable();
  }
  //#endregion Observable Getters
}
