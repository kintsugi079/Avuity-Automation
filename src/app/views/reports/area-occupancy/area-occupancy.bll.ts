import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, Subject, take } from 'rxjs';
import { copy } from '../../../utils/copy';
import { isFloat } from '../../../utils/utils';
import { BaseReportBll } from '../base.report.bll';
import { sensorAssets } from './area-occupancy.model';

@Injectable()
export class AreaOccupancyBll extends BaseReportBll {

  form;
  params = {
    groupBy: 'time',
    labelBy: 'time',
    locationName: "",
    buildingName: "",
    floorName: "",
    location: "",
    building: "",
    floor: "",
    areaTypes: [],
    areas: [],
    interval: '',
    areaIds: [],
    startDate: this.moment(new Date(), 'YYYY-MM-DD'),
    endDate: this.moment(new Date(), 'YYYY-MM-DD'),
    startTime: '08:00 AM',
    endTime: '05:00 PM',
    valRange: ''
  };
  assets = {
    locations: [],
    buildings: [],
    floors: [],
    neighborhoods: [],
    areaCategories: [],
    areaTypes: [],
    amenities: [],
    areas: []
  }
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
  selectedAreaType = []
  showArea: boolean = false;
  location: number;
  building: number;
  floor: number;
  allBuildings;
  allFloors;
  allLocations;
  allCategories;
  allAreaTypes = [];
  amenities;
  allAssets: any;
  mapFound: boolean;
  selectedFloor;
  selectedAreaTypes = [];
  selectedAmenities = [];
  selectedCategory = null;
  loadmap: boolean = false;
  interval = '1day'
  labels: any = [];

  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isChartsLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private areaOccupancyTableData = new Subject<any>();
  private occupancyChart = new Subject<any>();

  constructor(injector: Injector) {
    super(injector);
  }

  onSearchButtonClick() {
    this.isChartsLoading.next(true);
    this.occupancyChart.next(null)
    let area_types = []
    let areaTypesforApi = []
    let areasforApi = []
    for (let i of this.areaList) {
      for (let k of this.selectedArea) {
        if (k == i.id) {
          area_types.push(i.AreaTypeId)
        }
      }
    }
    area_types = [...new Set(area_types)]
    if (this.selectedAreaType.length < 1) {
      this.allAreaTypes.forEach(a => {
        areaTypesforApi.push(a.AreaTypeId)
      });
    } else {
      areaTypesforApi = this.selectedAreaType
    }
    if (this.selectedArea.length < 1) {
      this.allAreas.forEach(a => {
        areasforApi.push(a.id)
      });
    } else {
      areasforApi = this.selectedArea
    }

    if (this.selectedArea.length == 0) {
      this.params.areaIds = this.assets.areas.map(obj => { return obj.id });
    } else {
      this.params.areaIds = this.selectedArea;
    }

    let sTime = this.moment(this.startTime, 'hh:mm A').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm A').format('hh:mm A');
    this.params.startDate = this.moment(this.dateRange.from);
    this.params.endDate = this.moment(this.dateRange.to);
    this.params.interval = '60m';
    let dayDiff = this.moment(this.dateRange.to).diff(this.moment(this.dateRange.from), 'days') + 1;
    let hoursDiff = this.moment(this.endTime, 'hh:mm A').diff(this.moment(this.startTime, 'hh:mm A'), 'hours');
    if (dayDiff * hoursDiff > 100) {
      this.params.interval = '1d';
    }

    let url: string = `report-area-occupancy?startDate=${this.moment(this.dateRange.from).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format('YYYY-MM-DD')}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join('&weekdays[]=')}&interval=${this.params.interval}&BuildingId=${this.building}&floorIds[]=${this.selectedFloor}&ats=${areaTypesforApi}&ars=${areasforApi}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (this.isDestroyed || !res) {
          return;
        }
        const data = res.items;
        this.initializeChart(data);
        this.storage.saveReportsWeekdays(this.weekdays)
        this.storage.saveReportsData({ location: this.selectedLocation, building: this.selectedBuilding });
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            this.isChartsLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            this.isChartsLoading.next(false);
            break;
        }
      }));
  }

  generateDarkColorHex() {
    let color = "#";
    for (let i = 0; i < 3; i++)
      color += ("0" + Math.floor(Math.random() * Math.pow(16, 2) / 2).toString(16)).slice(-2);
    return color;
  }

  private initializeChart(data): void {

    let colors = ['#00C0C1', '#B098D6', '#43A8E8', '#FFB07A', '#ae1029', '#0065c2', '#9876aa', '#fb8649', '#d35b5c', '#3399CC'];
    let occupancy = {
      xAxisData: [],
      barChartData: [],
      areaDataSeries: [],
      legend: {
        data: ['Traffic Flow'],
        selected: { 'Traffic Flow': true }
      },
      showLabel: true,
      interval: '60m',
      endTime: '',
      formatter: (params: any) => {
        const m = this.moment(new Date(params[0].axisValue));
        const date = m.format('MM/DD/YYYY hh:mm A');
        let tooltip = '<div style="margin-left:3px;"><strong>Date:</strong> ' + date + '</div>';
        params.forEach((item) => {
          let val = item.value;
          if (val >= 0) {
            tooltip += '<span style="font-size:25px;color:' + item.color + '">\u25CF</span><strong>' + item.seriesName + ' :</strong> ' + (isFloat(val) ? val.toFixed(1) : val) + ' <br/>';
          }
        });
        return tooltip;
      },
      yAxisFormatter: (value) => {
        return value;
      }
    }
    let areaOccupancyData = data
    let responseData = []

    occupancy.xAxisData = [];
    occupancy.barChartData = [];
    occupancy.areaDataSeries = [];

    occupancy.interval = this.params.interval;
    occupancy.endTime = this.params.endTime;
    occupancy.legend = {
      data: ['Traffic Flow'],
      selected: { 'Traffic Flow': true }
    };

    const result = this.groupBy(areaOccupancyData, 'AreaId');

    Object.entries(result).forEach((item, index) => {

      let areaId = item[0]
      let areaDataArr: any = item[1]
      occupancy.xAxisData = [];
      occupancy.barChartData = [];
      let areaName = this.assets.areas.find(item => item.id == areaId).name;
      let areaSeries = {
        name: areaName,
        type: 'line',
        data: [],
        itemStyle: { color: colors[index] }
      };

      let prevDate = '', areaInCount = 0, startTime = this.moment(this.startTime, "hh:mm A"), endTime = this.moment(this.endTime, "hh:mm A");

      areaDataArr.forEach((dataPoint, index) => {

        let dateChanged = prevDate != this.moment(dataPoint.startTs).format('YYYY-MM-DD');

        if (dateChanged) {
          prevDate = this.moment(dataPoint.startTs).format('YYYY-MM-DD');
          areaInCount = dataPoint.inCount;
        } else {
          areaInCount = areaInCount + dataPoint.inCount;
        }

        dataPoint.areaInCount = areaInCount;
        if (this.moment(dataPoint.endTs.split(' ')[1], "HH:mm:ss").diff(startTime) > 0 && this.moment(dataPoint.startTs.split(' ')[1], "HH:mm:ss").diff(endTime) < 0) {
          dataPoint.locationName = this.params.locationName;
          dataPoint.buildingName = this.params.buildingName;
          dataPoint.floorName = this.params.floorName;
          dataPoint.areaName = areaName;
          dataPoint.areaTypeName = this.assets.areaTypes.find(item => item.AreaTypeId == dataPoint.AreaTypeId).AreaTypeName;
          dataPoint.categoryName = this.assets.areaCategories.find(item => item.AreaCategoryId == dataPoint.AreaCategoryId).categoryName;

          occupancy.xAxisData.push(dataPoint.endTs);
          areaSeries.data.push(dataPoint.inCount);

          responseData.push({
            'StartTs': this.moment(dataPoint.startTs).format("MM-DD-YYYY hh:mm A"), 'EndTs': this.moment(dataPoint.endTs).format("MM-DD-YYYY hh:mm A"),
            'LocationName': dataPoint.locationName, 'BuildingName': dataPoint.buildingName, 'FloorName': dataPoint.floorName, 'AreaName': dataPoint.areaName, 'AreaType': dataPoint.areaTypeName,
            'AreaCategory': dataPoint.categoryName, 'TrafficFlow': dataPoint.inCount
          })
        }
      });

      occupancy.legend.data.push(areaName);
      occupancy.legend.selected[areaName] = true;
      occupancy.areaDataSeries.push(areaSeries);
    });

    occupancy.xAxisData.forEach((function (endTs, index) {
      let totalIncount = areaOccupancyData.filter(i => i.endTs == endTs).map(o => o.inCount).reduce((a, c) => a + c)
      occupancy.barChartData.push(totalIncount);
    }).bind(this));

    let series = [];
    series.push({
      type: 'bar',
      name: occupancy.legend.data[0],
      //stack: 'total',
      data: occupancy.barChartData,
      animationDuration: 1000,
      animationEasing: 'cubicInOut',
      barMaxWidth: 30,
      label: {
        show: false,
        position: 'top',
        color: '#3888fa',
        fontSize: 12,
        formatter: (d: any) => {
          return d.value[1];
        }
      }
    })
    series.push(...occupancy.areaDataSeries);

    this.areaOccupancyTableData.next(responseData)
    this.setAreaOccupancyChart(occupancy, series)
    this.isChartsLoading.next(false);
  }

  setAreaOccupancyChart(occupancy, series) {

    let AreaOccupancyChart = {
      xAxis: {
        //name: 'Date',
        type: 'category',
        nameLocation: "middle",
        nameTextStyle: {
          color: "#0e86c2",
          padding: [10, 0, 0, 0]
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        boundaryGap: true,
        splitNumber: 0,
        data: occupancy.xAxisData,
        axisLabel: {
          color: "#0e86c2",
          interval: 0,
          rotate: 60,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: (value, index) => {
            let label = this.moment(value, 'YYYY-MM-DD HH:mm:ss').format('MM/DD/YY hh:mm A');
            let firstEndTime = this.moment(occupancy.xAxisData[0], 'YYYY-MM-DD HH:mm:ss').format('hh:mm A');
            if (label.indexOf(firstEndTime) > -1) {
              return label;
            } else if (occupancy.xAxisData.length < 20) {
              return label;
            } else {
              return '';
            }
          }
        }
      },
      yAxis: {
        name: '# of People',
        type: 'value',
        nameLocation: 'middle',
        nameTextStyle: {
          color: "#0e86c2",
          lineHeight: 56,
          verticalAlign: 'bottom',
          fontFamily: "Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif",
          fontWeight: 'bold',
          fontSize: 12,
          padding: [20, 0, 0, 0]
        },
        offset: 0,
        min: 0,
        axisLabel: {
          color: "#0e86c2"
        },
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
        formatter: occupancy.formatter,
        padding: [5, 10],
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
      },
      legend: occupancy.legend,
      series: series
    }
    this.occupancyChart.next(AreaOccupancyChart)
  }

  public async getSensorAssets(aofForm) {
    this.isLoading.next(true)
    this.form = aofForm
    return new Promise(async (resolve, reject) => {

      let url: string = `assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=1&only_xovis_sensor=0`;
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
          this.showArea = false

          if (this.location) {
            assets.buildings = assets.buildings.filter((building) => { return (building.locationId === this.location) });
          }
          if (this.building) {
            assets.floors = assets.floors.filter((floor) => { return (floor.buildingId === this.building) });
          }

          this.assets.locations = copy(this.allLocations)
          this.assets.buildings = copy(this.allBuildings)
          this.assets.floors = copy(assets.floors)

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
    this.isLoading.next(true)
    this.selectedArea = []
    this.location = event.detail.value;
    this.selectedLocation = this.location;
    this.assets.floors = [];
    this.assets.areaCategories = [];
    this.params.floor = "";

    this.assets.locations?.forEach(loc => {
      if (loc.locationId === this.location) {
        this.selectedLocation = loc;
      }
    });
    this.building = null;
    this.selectedBuilding = null;
    this.form.controls['buildingId'].setValue(this.building);
    if (this.location) {
      for (let i = 0; i < this.assets.locations.length; i++) {
        if (this.location == this.assets.locations[i].locationId) {
          this.locationName = this.assets.locations[i].locationName
          this.params.location = this.assets.locations[i].locationId
          this.params.locationName = this.assets.locations[i].locationName
        }
      }
    }
    //this.params.locationName = this.params.location ? this.assets.locations.find(item => item.id==this.params.location).name : "";

    if (this.allBuildings) {
      this.showArea = false
      this.assets.buildings = this.allBuildings.filter((val) => val.locationId === this.location);
      this.building = null;
      this.floor = null;
    }
    this.isLoading.next(false)

    if (!this.selectedLocation) this.selectedLocation = null;
  }

  onBuildingsChanged(event) {
    this.isLoading.next(true)
    this.selectedArea = []
    this.building = event.detail.value;
    this.assets.areaTypes = [];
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
        for (let i = 0; i < this.assets.buildings.length; i++) {
          if (this.building == this.assets.buildings[i].buildingId) {
            this.buildingName = this.assets.buildings[i].buildingName
            this.params.building = this.assets.buildings[i].buildingId
            this.params.buildingName = this.assets.buildings[i].buildingName
          }
        }
      }
    }
    //this.params.buildingName = this.params.building ? this.assets.buildings.find(item => item.id==this.params.building).name : "";

    this.isLoading.next(false)
  }

  async onFloorsSelected() {
    this.isLoading.next(true)
    this.selectedArea = []
    this.selectedAreaType = []
    this.assets.areaTypes = [];

    this.showArea = false
    if (this.selectedFloor) {
      for (let i = 0; i < this.assets.floors.length; i++) {
        if (this.selectedFloor == this.assets.floors[i].floorId) {
          this.floorName = this.assets.floors[i].floorName
          this.params.floor = this.assets.floors[i].floorId
          this.params.floorName = this.assets.floors[i].floorName
        }
      }
    }

    if (this.selectedFloor && this.selectedFloor.length > 4) {
      this.selectedFloor.splice(-1);
      this.toast.presentToast('You can select maximum 4 floors', 2000, 'warn');
      return;
    }
    let assets = { areaCategories: [{ AreaCategoryId: "0", categoryName: "All Area Categories" }] };

    let url: string = `assets/area-categories-v2?floorIds[]=${this.selectedFloor}&include_capacity=1&with_line_counter_sensor=1`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        assets.areaCategories = res.items.map((obj) => { return { AreaCategoryId: obj.AreaCategoryId, categoryName: obj.categoryName } })
        assets.areaCategories = assets.areaCategories.filter((thing, index) => {
          const _thing = JSON.stringify(thing);
          return index === assets.areaCategories.findIndex(obj => {
            return JSON.stringify(obj) === _thing;
          });
        });
        assets.areaCategories.unshift({ AreaCategoryId: "0", categoryName: "All Area Categories" });
        this.allCategories = assets.areaCategories;
        this.assets.areaCategories = assets.areaCategories;
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            this.isLoading.next(false);
            break;
        }
      }));

    let area_assets = { areas: [{ AreaCategoryId: "0", AreaTypeId: "", Id: '', name: '' }] };
    url = `assets/get-areas?floorId=${this.selectedFloor}&with_sensor=0&with_line_counter_sensor=1&with_amenities=0&with_sensor_list=0`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        area_assets.areas = res.items.map((obj) => { return { AreaCategoryId: obj.areaCatId, AreaTypeId: obj.areaTypeId, id: obj.id, name: obj.name, amenities: obj.amenities } })
        area_assets.areas.sort((a, b) => { return a.name.toLocaleLowerCase() > b.name.toLocaleLowerCase() ? 1 : -1; });
        area_assets.areas = area_assets.areas.filter((thing, index) => {
          const _thing = JSON.stringify(thing);
          return index === area_assets.areas.findIndex(obj => {
            return JSON.stringify(obj) === _thing;
          });
        });

        this.allAreas = area_assets.areas;
        this.areaList = this.allAreas
        this.assets.areas = area_assets.areas

      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            this.isLoading.next(false);
            break;
        }
      }));

    let type_assets
    url = `assets/area-types-v2?floorIds[]=${this.selectedFloor}&with_line_counter_sensor=1`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (res.statusCode == 200) {
          if (this.selectedFloor) {
            this.selectedCategory = null
            this.showArea = true
          }
        }
        type_assets = res.data.map((obj) => { return { AreaTypeId: obj.AreaTypeId, AreaTypeName: obj.AreaTypeName, useInCapacity: obj.useInCapacity } })
        type_assets = type_assets.filter((thing, index) => {
          const _thing = JSON.stringify(thing);
          return index === type_assets.findIndex(obj => {
            return JSON.stringify(obj) === _thing;
          });
        });
        this.allAreaTypes = type_assets;
        this.assets.areaTypes = type_assets;

      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            this.isLoading.next(false);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            this.isLoading.next(false);
            break;
        }
      }));

    this.isLoading.next(false);
  }

  async onAreaTypeSelected() {
    this.isLoading.next(true)

    this.selectedArea = []
    this.areaList = []

    this.params.areaTypes = this.selectedAreaType

    if (this.selectedAreaType.length != 0) {
      for (let i of this.selectedAreaType) {
        for (let [k, c] of Object.entries(this.assets.areas)) {
          if (i == c['AreaTypeId']) {
            this.areaList.push({ AreaCategoryId: c['AreaCategoryId'], AreaTypeId: c['AreaTypeId'], id: c['id'], name: c['name'] })
          }
        }
      }

    } else
      if (this.selectedCategory == 0) {
        this.areaList = this.assets.areas;
      }

    this.isLoading.next(false)
  }

  onAreaSelected() {
    this.params.areas = this.selectedArea
  }

  groupBy(array, key) {
    // Return the end result
    return array.reduce((result, currentValue) => {
      // If an array already present for key, push it to the array. Else create an array and push the object
      (result[currentValue[key]] = result[currentValue[key]] || []).push(
        currentValue
      );
      // Return the current iteration `result` value, this will be taken as next iteration `result` value and accumulate
      return result;
    }, {}); // empty object is the initial value for result object
  };

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isChartsLoading$(): Observable<boolean> {
    return this.isChartsLoading.asObservable();
  }

  public get occupancyChart$(): Observable<any> {
    return this.occupancyChart.asObservable();
  }

  public get areaOccupancyTableData$(): Observable<any> {
    return this.areaOccupancyTableData.asObservable();
  }
  //#region Observable Getters
}
