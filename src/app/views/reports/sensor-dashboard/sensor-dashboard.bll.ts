import { Injectable, Injector } from '@angular/core';
import { FormGroup } from '@angular/forms';
import Feature from 'ol/Feature';
import { Circle as CircleObj } from 'ol/geom';
import { Observable, Subject, take } from 'rxjs';
import { AssetsService } from '../../../services/assets/assets.service';
import { copy } from '../../../utils/copy';
import { baseUrl, fahrenheitToCelsius } from '../../../utils/utils';
import { BaseReportBll } from '../base.report.bll';
import { MapService } from '../../../services/map/map.service';

@Injectable()
export class SensorDashboardBll extends BaseReportBll {

  private isLoading = new Subject<boolean>();
  private isTempLoading = new Subject<boolean>();
  private isSoundLoading = new Subject<boolean>();
  private isUtilLoading = new Subject<boolean>();

  private utilization = new Subject<any>();
  private occupancyTime = new Subject<any>();
  private avgOccupancy = new Subject<any>();
  private temperature = new Subject<any>();
  private sound = new Subject<any>();
  private util = new Subject<any>();

  sensorForm: FormGroup;
  dateFilter = 'this-month';
  noDataUtilization: boolean;
  noDataOccupancy: boolean;
  noDataTemperature: boolean;
  noDataSound: boolean;
  noDataUtil: boolean;
  buildingAssets = [];
  floorAssets = [];
  isMap: boolean = false;
  featureId;
  buildingDetail;
  mapBuilding;
  showBuildingInfo: boolean = false;
  location = 0;
  building = 0;
  locations;
  buildings
  allBuildingIds = [];
  allFloorIds = [];
  mapBuildings = [];
  allMapBuildings = [];
  allLocations;
  allAssets: any[];
  assets;
  areaTypes;
  areaCategories;
  areaCategory;
  areaType;
  allAreaTypes;
  centerLat = 40.710610;
  centerLong = -73.975242;
  zoom = 3;
  UtilizationdataToPlot;
  OccupancydataToPlot;
  AvgOccupancydataToPlot;
  TemperaturedataToPlot;
  SounddataToPlot;
  UtildataToPlot;
  reportTotalAreaCount = 0;
  allBuildingsSensorCount = 0;
  tooltip_bubbleChart;
  totalAreaCount = 0;
  selectedLocationName = 'All Locations';
  selectedBuildingName = 'All Buildings';
  selectedAreaTypeName = 'All Area Types';
  interval = '';
  start;
  end;

  private readonly lineChart: any = {
    title: {
    },
    xAxis: {
      //name: 'Date',
      type: 'time',
      nameLocation: "middle",
      nameTextStyle: {
        padding: [10, 0, 0, 0]
      },
      boundaryGap: false,
      splitNumber: 0,
      axisLabel: {
        interval: 0,
        rotate: 60,
        showMinLabel: true,
        showMaxLabel: true,
        formatter: (value: any) => {
          return this.moment(value).format('MMM,DD');
        }
      }
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        interval: 0,
        //rotate: 60,
        showMinLabel: true,
        showMaxLabel: true,
        color: "#0e86c2",
        formatter: (value: any) => {
          return value + '%';
        },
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
      backgroundColor: "rgb(0 0 0 / 57%)",
      textStyle: {
        color: "#fff"
      },
      trigger: 'axis',
      formatter: (params: any[]) => {
        let time = '';
        if (params[0].value[2] != null) {
          time = params[0].value[2] > 12 ? ('- at ' + (parseInt(params[0].value[2]) - 12) + ' PM') : ('- at ' + params[0].value[2] + ' AM');
        }
        return 'Date: ' + this.moment(params[0].value[0]).format("MMM. DD, YYYY") + '<br/>' +
          '<span style="margin-right:5px;font-size:25px;color:' + params[1].color + '">\u25CF</span><strong>' + params[1].seriesName + ':</strong> ' + params[1].value[1].toFixed(1) + ' % ' + time + ' <br/>' +
          '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span><strong>' + params[0].seriesName + ':</strong> ' + params[0].value[1].toFixed(1) + ' %';
      },
      padding: [5, 10]
    },
    legend: {
      data: [],
      top: 0
    },
    series: [{
      name: '',
      itemStyle: {
        color: '#3888fa',
      },
      lineStyle: {
        width: 2
      },
      axisLabel: {
        //interval: 0,
        rotate: 30
      },
      smooth: true,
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
      smooth: true,
      type: 'line',
      itemStyle: {
        color: '#FF005A'
      },
      lineStyle: {
        width: 2
      },
      areaStyle: {
        color: '#f3f8ff'
      },
      axisLabel: {
        //interval: 0,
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

  colors: string[] = ['#0086F9', '#00C763', '#FFD160', '#FF3E44'];

  legendData = [];

  tempInF: boolean = true;

  private get lineChartCopy(): any {
    return copy(this.lineChart);
  }

  constructor(
    injector: Injector,
    private assetsService: AssetsService,
    private mapService: MapService
  ) {
    super(injector);
  }

  setForm(form) {
    this.sensorForm = form;
  }

  setUnitOfTemp(tempInF:boolean): void {
    this.tempInF = tempInF;
  }

  clickBuilding(building) {
    console.dir(building)
    this.showBuildingInfo = true
    this.reportTotalAreaCount = 0

    this.building = building.BuildingId
    this.sensorForm.controls['buildingId'].setValue(this.building.toString());
    this.mapBuilding = building;
    this.zoom = 20;
    this.centerLat = +this.mapBuilding.latlng.split(',')[0];
    this.centerLong = +this.mapBuilding.latlng.split(',')[1]
    this.reportTotalAreaCount = parseInt(building.sensor_area_count)
     
    let url = `/reports/building-details?buildingId=${this.building}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          this.buildingDetail = res.data
        },
        error: (error) => {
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
        }
      }));
  }

  onCloseBuildingInfo(start, end) {
    this.showBuildingInfo = false
  }

  createCircleFeatures(coordinates, radius, b, color) {
    const circleFeature = new Feature({
      geometry: new CircleObj(coordinates, radius),
      name: b.buildingName,
      id: b.BuildingId,
      color: color
    });
    circleFeature.setId(b.BuildingId);
    return circleFeature;
  }

  public async getLocations(start, end) {
    this.isLoading.next(true);
    this.start = start
    this.end = end
    let url = `assets/get-assets-with-sensors?include_all_locations=2`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: async (res) => {
          if (this.isDestroyed) {
            return;
          }
          this.allAssets = [...res.data];
          this.allLocations = await this.assetsService.getLocations(res)
          await this.getBuildings().then(() => {
            this.isLoading.next(false);
          })
        },
        error: (error) => {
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
        }
      }));
  }

  public async getBuildings(filter?) {
    this.isLoading.next(true);
    let url = `reports/buildings?startDate=${this.moment(this.start).format('YYYY-MM-DD')}&endDate=${this.moment(this.end).format('YYYY-MM-DD')}`;
    this.allBuildingsSensorCount = 0
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: async (res) => {
          if (this.isDestroyed) {
            return;
          }
          let allowedLocations = await this.storage.getAllowedLocations()
          if (allowedLocations && allowedLocations.length > 0) {
            res.items = res.items.filter(item => allowedLocations.indexOf(item.LocationId) > -1);
          }

          await this.setData(res, filter).then(() => {
            this.getAreaTypes()
            this.getAreaCategories()
            this.getUtilization(this.areaCategory, this.areaType)
          })
          this.isLoading.next(false);
        },
        error: (error) => {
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
        }
      }));
  }

  public async setData(res, filter?) {
    const protocol = location.protocol;
    this.allMapBuildings = res.items;
    this.allMapBuildings.forEach((building) => {
      this.allBuildingsSensorCount += parseInt(building.sensor_area_count)
      let avgOccupancy = parseFloat(building.avgOccupancy)
      let icon = { url: '', labelOrigin: { x: 12, y: 40 } }
      if (avgOccupancy >= 0 && avgOccupancy <= 25) {
        icon.url = `${protocol}//maps.google.com/mapfiles/ms/micons/blue-dot.png`;
      } else if (avgOccupancy >= 26 && avgOccupancy <= 50) {
        icon.url = `${protocol}//maps.google.com/mapfiles/ms/micons/green-dot.png`;
      }
      else if (avgOccupancy >= 51 && avgOccupancy <= 75) {
        icon.url = `${protocol}//maps.google.com/mapfiles/ms/micons/yellow-dot.png`;
      }
      else if (avgOccupancy >= 76 && avgOccupancy <= 100) {
        icon.url = `${protocol}//maps.google.com/mapfiles/ms/micons/red-dot.png`;
      }
      building.icon = icon

      let label: google.maps.MarkerLabel = {
        color: 'blue',
        fontWeight: 'bold',
        fontFamily: '',
        fontSize: '',
        text: building.buildingName
      }
      building.label = label
      // Advanced marker content for MapAdvancedMarker
      building.content = this.mapService.createAdvancedContent(building.buildingName, icon.url);

    })
    this.mapBuildings = this.allMapBuildings
    this.reportTotalAreaCount = this.allBuildingsSensorCount


    let assets = { locations: [], buildings: [], floors: [] };

    let buildings: [];
    buildings = res.items.map((obj) => { return { locationId: obj.LocationId, buildingId: obj.BuildingId, buildingName: obj.buildingName, sensor_area_count: obj.sensor_area_count } })

    this.buildings = buildings.filter((thing, index) => {
      const _thing = JSON.stringify(thing);
      return index === buildings.findIndex(obj => {
        return JSON.stringify(obj) === _thing;
      });
    });

    this.allLocations = this.allLocations?.filter((thing, index) => {
      const _thing = JSON.stringify(thing);
      return index === this.allLocations.findIndex(obj => {
        return JSON.stringify(obj) === _thing;
      });
    });

    let filtered_locations = []
    for (let [key1, l] of Object.entries(this.allLocations || {})) {
      for (let [key2, b] of Object.entries(this.buildings)) {
        this.allBuildingIds.push(b['buildingId'])
        if (b['buildingName'] === l['buildingName']) {
          this.allFloorIds.push(l['floorId'])
          filtered_locations.push(l)
        }
      }
    }
    filtered_locations = filtered_locations.map((obj) => { return { locationId: obj.locationId, locationName: obj.locationName } });

    this.locations = filtered_locations.filter((thing, index) => {
      const _thing = JSON.stringify(thing);
      return index === filtered_locations.findIndex(obj => {
        return JSON.stringify(obj) === _thing;
      });
    });

    this.allFloorIds = [...new Set(this.allFloorIds)]
    this.allBuildingIds = [...new Set(this.allBuildingIds)]
    this.floorAssets = this.allFloorIds
    this.buildingAssets = this.allBuildingIds
    assets.locations = this.locations;
    assets.buildings = this.buildings;
    this.assets = assets
    if (filter) {
      if (this.location != 0) {
        this.buildings = this.assets.buildings.filter((val) => val.locationId === this.location);
        this.allFloorIds = []
        this.allBuildingIds = []

        for (let a of this.allAssets) {
          if (a.locationId == this.location) {
            this.allBuildingIds.push(a.buildingId);
            this.allFloorIds.push(a.floorId);
          }
        }
  
        this.allFloorIds = [...new Set(this.allFloorIds)]
        this.allBuildingIds = [...new Set(this.allBuildingIds)]
      }
      if (this.building != 0) {
        this.allFloorIds = []
        this.allBuildingIds = []

        for (let a of this.allAssets) {
          if (a.buildingId == this.building) {
            this.allBuildingIds.push(a.buildingId);
            this.allFloorIds.push(a.floorId);
          }
        }

        this.allFloorIds = [...new Set(this.allFloorIds)]
        this.allBuildingIds = [...new Set(this.allBuildingIds)]
      }
    }

    this.reportTotalAreaCount = 0;
    this.buildings.forEach((function (building) {
      if (this.building == 0) {
        this.reportTotalAreaCount += parseInt(building.buildingId == 0 ? 0 : building.sensor_area_count);
      } else if (building.buildingId == this.building) {
        this.reportTotalAreaCount += parseInt(building.buildingId == 0 ? 0 : building.sensor_area_count);
      }
    }).bind(this));
  }

  public async getAreaTypes() {
    let url = `assets/area-types-v2?`;
    if (this.allFloorIds.length>0) {
      for (let i of this.allFloorIds) {
        url += 'floorIds[]=' + i + '&'
      }
      url += 'with_line_counter_sensor=0'
    }
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          this.areaTypes = res.data.map((obj) => { return { id: obj.AreaTypeId, name: obj.AreaTypeName } })
          this.allAreaTypes = this.areaTypes
        },
        error: (error) => {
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
        }
      }));
  }

  public async getAreaCategories() {
    let url = `assets/area-categories-v2?`;
    if (this.allFloorIds.length>0) {
      for (let i of this.allFloorIds) {
        url += 'floorIds[]=' + i + '&'
      }
      url += 'include_capacity=1&include_area_type=1'
    }
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          this.areaCategories = res.items.map((obj) => { return { AreaCategoryId: obj.AreaCategoryId, categoryName: obj.categoryName, AreaTypes: obj.areaTypes } })
        },
        error: (error) => {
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
        }
      }));
  }

  public async getUtilization(areaCategory, areaType) {
    let utilization_data = {
      seriesOneData: [],
      seriesTwoData: [],
      legend: ['Average Utilization', 'Peak Utilization'],
      yAxisFormatter: (value) => {
        return value + '%';
      },
      formatter: (params: any[]) => {
        let time = '';
        if (params[0].value[2] != null) {
          time = params[0].value[2] > 12 ? ('- at ' + (parseInt(params[0].value[2]) - 12) + ' PM') : ('- at ' + params[0].value[2] + ' AM');
        }
        return 'Date: ' + this.moment(params[0].value[0]).format("MMM. DD, YYYY") + '<br/>' +
          '<span style="margin-right:5px;font-size:25px;color:' + params[1].color + '">\u25CF</span><strong>' + params[1].seriesName + ':</strong> ' + params[1].value[1].toFixed(1) + ' % ' + time + ' <br/>' +
          '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span><strong>' + params[0].seriesName + ':</strong> ' + params[0].value[1].toFixed(1) + ' %';
      },
    }
    let url = `reports/utilization?buildingIds=`;
    if (this.allBuildingIds) {
      for (let i = 0; i < this.allBuildingIds.length; i++) {
        if (i == (this.allBuildingIds.length - 1)) {
          url += this.allBuildingIds[i]
        } else {
          url += this.allBuildingIds[i] + '%2C'
        }
      }
      if (areaCategory && areaCategory != 0) {
        url += '&areaCategoryId=' + areaCategory
      }
      if (areaType && areaType != 0) {
        url += '&areaTypeId=' + areaType
      }
      url += '&startDate=' + this.moment(this.start).format('YYYY-MM-DD') + '&endDate=' + this.moment(this.end).format('YYYY-MM-DD')
    }
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          let utilData = res.items;
          for (var m = this.moment(this.start); m.isBefore(this.moment(this.end)); m.add(1, 'days')) {
            let util = utilData.find((item) => item.date == m.format('YYYY-MM-DD'));

            var date = m.startOf('day').toDate();

            utilization_data.seriesOneData.push([date, util ? parseFloat(util.avg_utilization) : 0, util ? util.peakUtilizationHour : null]);
            utilization_data.seriesTwoData.push([date, util ? parseFloat(util.peak_utilization) : 0, util ? util.peakUtilizationHour : null]);
          }

          const utilization_chart = this.lineChartCopy;
          utilization_chart.xAxis.type = utilization_data.seriesOneData.length < 8 ? 'category' : 'time',
            utilization_chart.legend.data = utilization_data.legend
          utilization_chart.series[0].name = utilization_data.legend[0]
          utilization_chart.series[0].data = utilization_data.seriesOneData
          utilization_chart.series[1].name = utilization_data.legend[1]
          utilization_chart.series[1].data = utilization_data.seriesTwoData
          utilization_chart.yAxis.axisLabel.formatter = utilization_data.yAxisFormatter
          utilization_chart.tooltip.formatter = utilization_data.formatter
          utilization_chart.title = {
            show: (utilization_data.seriesOneData.length === 0 && utilization_data.seriesTwoData.length === 0),
            textStyle: {
              color: '#0165c3',
              fontSize: 20
            },
            text: "No data",
            left: "center",
            top: "center"
          }
          this.utilization.next(utilization_chart);
        },
        error: (error) => {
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
        }
      }));
    this.getOccupancy(areaCategory, areaType)
    this.getTemperature(areaCategory, areaType)
    this.getSoundUtilization(areaCategory, areaType)
  }

  public async getOccupancy(areaCategory, areaType) {
    let occupancy_data = {
      seriesOneData: [],
      seriesTwoData: [],
      legend: ['Average Occupancy', 'Peak Occupancy'],
      yAxisFormatter: (value: any) => {
        return value + '%';
      },
      formatter: (params: any[]) => {
        let time = '';
        if (params[0].value[2] != null) {
          time = params[0].value[2] > 12 ? ('- at ' + (parseInt(params[0].value[2]) - 12) + ' PM') : ('- at ' + params[0].value[2] + ' AM');
        }
        return 'Date: ' + this.moment(params[0].value[0]).format("MMM. DD, YYYY") + '<br/>' +
          '<span style="margin-right:5px;font-size:25px;color:' + params[1].color + '">\u25CF</span><strong>' + params[1].seriesName + ':</strong> ' + params[1].value[1].toFixed(1) + ' % ' + time + ' <br/>' +
          '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span><strong>' + params[0].seriesName + ':</strong> ' + params[0].value[1].toFixed(1) + ' %';
      }
    }

    let people_data = {
      seriesOneData: [],
      seriesTwoData: [],
      legend: ['Average Occupancy', 'Average People'],
      yAxisFormatter: (value: any) => {
        return value;
      },
      formatter: (params: any[]) => {
        return 'Date: ' + this.moment(params[0].value[0]).format("MMM. DD, YYYY") + '<br/>' +
          '<span style="margin-right:5px;font-size:25px;color:' + params[0].color + '">\u25CF</span><strong>' + params[0].seriesName + ':</strong> ' + params[0].value[1].toFixed(1) + ' %<br/>' +
          '<span style="margin-right:5px;font-size:25px;color:' + params[1].color + '">\u25CF</span><strong>' + params[1].seriesName + ':</strong> ' + params[1].value[1].toFixed(1);
      }
    }

    let url = `reports/occupancy?buildingIds=`;
    if (this.allBuildingIds) {
      for (let i = 0; i < this.allBuildingIds.length; i++) {
        if (i == (this.allBuildingIds.length - 1)) {
          url += this.allBuildingIds[i]
        } else {
          url += this.allBuildingIds[i] + '%2C'
        }
      }
      if (areaCategory && areaCategory != 0) {
        url += '&areaCategoryId=' + areaCategory
      }
      if (areaType) {
        url += '&areaTypeId=' + areaType
      }
      url += '&startDate=' + this.moment(this.start).format('YYYY-MM-DD') + '&endDate=' + this.moment(this.end).format('YYYY-MM-DD')
    }
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          let occData = res.items;
          for (var m = this.moment(this.start); m.isBefore(this.moment(this.end)); m.add(1, 'days')) {
            let occ = occData.find((item) => item.date == m.format('YYYY-MM-DD'));

            var date = m.startOf('day').toDate();
            occupancy_data.seriesOneData.push([date, occ ? parseFloat(occ.avg_occupancy) : 0, occ ? occ.peakOccupancyHour : null]);
            occupancy_data.seriesTwoData.push([date, occ ? parseFloat(occ.peak_occupancy) : 0, occ ? occ.peakOccupancyHour : null]);

            people_data.seriesOneData.push([date, occ ? parseFloat(occ.avg_occupancy) : 0, occ ? occ.peakOccupancyHour : null]);
            people_data.seriesTwoData.push([date, occ ? parseFloat(occ.avg_people || 0) : 0, null]);
          }

          const occupancy_chart = this.lineChartCopy;
          occupancy_chart.xAxis.type = occupancy_data.seriesOneData.length < 8 ? 'category' : 'time',
            occupancy_chart.legend.data = occupancy_data.legend
          occupancy_chart.series[0].name = occupancy_data.legend[0]
          occupancy_chart.series[0].data = occupancy_data.seriesOneData
          occupancy_chart.series[1].name = occupancy_data.legend[1]
          occupancy_chart.series[1].data = occupancy_data.seriesTwoData
          occupancy_chart.yAxis.axisLabel.formatter = occupancy_data.yAxisFormatter
          occupancy_chart.tooltip.formatter = occupancy_data.formatter
          occupancy_chart.title = {
            show: (occupancy_data.seriesOneData.length === 0 && occupancy_data.seriesTwoData.length === 0),
            textStyle: {
              color: '#0165c3',
              fontSize: 20
            },
            text: "No data",
            left: "center",
            top: "center"
          }

          this.occupancyTime.next(occupancy_chart);

          const people_chart = this.lineChartCopy;
          people_chart.xAxis.type = people_data.seriesOneData.length < 8 ? 'category' : 'time',
            people_chart.legend.data = people_data.legend
          people_chart.series[0].name = people_data.legend[0]
          people_chart.series[0].data = people_data.seriesOneData
          people_chart.series[1].name = people_data.legend[1]
          people_chart.series[1].data = people_data.seriesTwoData
          people_chart.yAxis.axisLabel.formatter = people_data.yAxisFormatter
          people_chart.tooltip.formatter = people_data.formatter
          people_chart.title = {
            show: (people_data.seriesOneData.length === 0 && people_data.seriesTwoData.length === 0),
            textStyle: {
              color: '#0165c3',
              fontSize: 20
            },
            text: "No data",
            left: "center",
            top: "center"
          }
          this.avgOccupancy.next(people_chart);
        },
        error: (error) => {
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
        }
      }));
  }

  getTempColor(val) {
    if (val < 63) {
      return { color: '#1ed1d1', min: 0, max: 62 };
    }
    if (val > 62 && val < 68) {
      return { color: this.colors[0], min: 62, max: 67 };
    }
    if (val > 67 && val < 77) {
      return { color: this.colors[1], min: 67, max: 76 };
    }
    if (val > 76 && val < 82) {
      return { color: this.colors[2], min: 76, max: 81 };
    }
    if (val > 81 && val < 87) {
      return { color: '#e68b02', min: 81, max: 86 };
    }
    if (val > 86) {
      return { color: this.colors[3], min: 86, max: 200 };
    }
  }

  public async getTemperature(areaCategory, areaType) {
    this.isTempLoading.next(true)
    this.temperature.next(null);

    let url = 'report-scatter-plot?pageSize=0&startDate=' + this.moment(this.start).format('YYYY-MM-DD') + '&endDate=' + this.moment(this.end).format('YYYY-MM-DD') + '&ranges[]=62&ranges[]=67&ranges[]=76&ranges[]=81&ranges[]=86&blds=';
    if (this.allBuildingIds) {
      for (let i = 0; i < this.allBuildingIds.length; i++) {
        if (i == (this.allBuildingIds.length - 1)) {
          url += this.allBuildingIds[i]
        } else {
          url += this.allBuildingIds[i] + ','
        }
      }
      if (areaCategory && areaCategory != 0) {
        url += '&AreaCategoryId=' + areaCategory
      }
      if (areaType && areaType != 0) {
        url += '&AreaTypeId=' + areaType
      }
      url += '&reportType=temperature'
    }

    let buildingIds = this.building == 0 ? this.allBuildingIds : [this.building];

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            let data = res.data;
            data.temperature && data.temperature.sort((a, b) => { return this.moment(new Date(a.date)).format('YYYY-MM-DD') > this.moment(new Date(b.date)).format('YYYY-MM-DD') ? 1 : -1; });
            let tempValue = [];
            data.temperature && data.temperature.forEach((item) => {

              item.value = Math.round(item.avgTemperature);
              if (item.value < 106) {
                let values = this.getTempColor(Math.round(item.avgTemperature));
                item.color = values.color
                item.avgTemperatureF = item.value;
                item.avgTemperatureC = fahrenheitToCelsius(item.avgTemperature);
                tempValue.push({
                  value: [item.date, this.tempInF ? item.avgTemperatureF : item.avgTemperatureC],
                  name: item.color,
                  avgTemperatureF: item.avgTemperatureF,
                  avgTemperatureC: item.avgTemperatureC,
                  areaCount: parseInt(item.areaCount),
                  totalArea: parseInt(item.areaCount),
                  color: item.color,
                  min: values.min,
                  max: values.max,
                  BuildingIds: buildingIds,
                  AreaTypeIds: this.areaType ? [this.areaType] : this.areaTypes?.map(function (am) { return am.id; }),
                  itemStyle: { color: item.color }
                });
              }
            });

            ///////////////////////

            this.setTempChart(tempValue)
            this.isTempLoading.next(false)
          }
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isTempLoading.next(false)
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isTempLoading.next(false)
              this.isLoading.next(false);
              break;
          }
        }
      }));
  }

  setTempChart(tempValue,) {
    let max = Math.max.apply(Math, tempValue.map((o) => { return o.areaCount; }));
    let min = Math.min.apply(Math, tempValue.map((o) => { return o.areaCount; }));
    let fact = max != min ? 20 / (max - min) : 0;
    let days = this.moment(this.end).diff(this.moment(this.start), 'days');
    const chart_data = {
      values: tempValue,
      legendData: this.legendData,
      xAxisLabel: 'Date',
      yAxisLabel: (this.tempInF ? 'Temperature (°F)' : 'Temperature (°C)'),
      markArea: {
        silent: false,
        data: [
          [
            {
              yAxis: this.tempInF ? 76 : 24,
              itemStyle: {
                color: "#9BE29A"
              }
            },
            {
              yAxis: this.tempInF ? 68 : 20,
              itemStyle: {
                color: "#9BE29A"
              }
            }
          ]
        ]
      },
      tooltipFormatter: (params) => {
        if (!params.data.areaCount) {
          return;
        }
        let type = 'temperature'
        return '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Avg. Temp: </strong>' + params.value[1] + (this.tempInF ? '°F' : '°C') + '<br/>'
          + '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Area Count: </strong>' + params.data.areaCount + ' of ' + this.reportTotalAreaCount + ' areas<br/>'
          + '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Area Detail: ' +
          `<a href="${baseUrl}/area-details?reportType=${type}&avgTemperature=${params.data.value[1]}&areaCount=${params.data.areaCount}&buildingIds=${params.data.BuildingIds}&areaTypeIds=${params.data.AreaTypeIds}&startDate=${this.moment(params.data.value[0]).format('YYYY-MM-DD')}&endDate=${this.moment(params.data.value[0]).format('YYYY-MM-DD')}&min=${params.data.min}&max=${params.data.max}&locationName=${this.selectedLocationName}&buildingName=${this.selectedBuildingName}&areaTypeName=${this.selectedAreaTypeName}&interval=${this.dateFilter}&fromSensor=${true}" 
                    style="text-decoration:underline;color:#0086F9;font-size:13px;font-weight:400;" target="_blank">Click for detail...</a>`;

      },
      symbolSize: (val, obj) => {
        return 10 + (obj.data.areaCount - min) * fact;
      },
    }
    let chart = {
      title: {
        show: (chart_data.values.length === 0),
        textStyle: {
          color: '#0165c3',
          fontSize: 20
        },
        text: "No data",
        left: "center",
        top: "center"
      },
      grid: {
        left: 30,
        bottom: 30,
        right: 30,
        top: 30,
        containLabel: true
      },
      tooltip: {
        trigger: "item",
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
        confine: true,
        enterable: true,
        hideDelay: 1000,
        showDelay: 100,
        containLabel: true,
        position: (point, params, dom, rect, size) => {
          return [point[0], point[1]];
        },
        formatter: chart_data.tooltipFormatter
      },
      legend: {
        orient: 'horizontal',
        show: true,
        top: 0,
        data: chart_data.legendData,
      },
      xAxis: {
        type: chart_data.xAxisLabel == 'Date' ? 'category' : 'value',
        //data: categories,
        boundaryGap: false,
        splitLine: {
          show: true
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        name: chart_data.xAxisLabel,
        nameLocation: "middle",
        nameTextStyle: {
          padding: chart_data.xAxisLabel == 'Date' ? [25, 0, 0, 0] : [10, 0, 0, 0],
          color: "#0e86c2"
        },
        axisLabel: {
          interval: 0,
          rotate: chart_data.xAxisLabel == 'Date' ? 30 : 0,
          formatter: (val, index) => {
            if (days > 40) {
              return index % 4 == 0 ? this.moment(val, 'YYYY-MM-DD').format('MM/DD/YY') : '';
            } else if (days > 20) {
              return index % 2 == 0 ? this.moment(val, 'YYYY-MM-DD').format('MM/DD/YY') : '';
            } else {
              return this.moment(val, 'YYYY-MM-DD').format('MM/DD/YY')
            }
          },
          color: "#0e86c2"

        }
      },
      yAxis: {
        type: chart_data.xAxisLabel == 'Date' ? 'value' : 'value',
        axisLine: {
          show: true,
          onZero: false,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        axisLabel: {
          color: "#0e86c2"
        },
        name: chart_data.yAxisLabel,
        nameLocation: "middle",
        nameTextStyle: {
          padding: [0, 0, 20, 0]
        },
        min: (value) => {
          return chart_data.xAxisLabel == 'Date' ? value.min - 5 : 0;
        },
        max: chart_data.xAxisLabel == 'Date' && chart_data.yAxisLabel != 'Temperature (°C)' ? (value) => {
          return (value.max < 80 ? 80 : ((value.max / 10) + 1) * 10);
        } : undefined
      },
      series: [{
        type: 'scatter',
        data: chart_data.values,
        symbolSize: chart_data.symbolSize,
        markArea: chart_data.markArea
      }]
    };
    this.temperature.next(chart);
  }

  setSoundChart(chart_data) {
    let chart = {
      title: {
        show: (chart_data.values.length === 0),
        textStyle: {
          color: '#0165c3',
          fontSize: 20
        },
        text: "No data",
        left: "center",
        top: "center"
      },
      grid: {
        left: 30,
        bottom: 30,
        right: 30,
        top: 30,
        containLabel: true
      },
      tooltip: {
        trigger: "item",
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
        confine: true,
        enterable: true,
        hideDelay: 1000,
        showDelay: 100,
        containLabel: true,
        position: (point, params, dom, rect, size) => {
          return [point[0], point[1]];
        },
        formatter: chart_data.tooltipFormatter
      },
      legend: {
        orient: 'horizontal',
        show: true,
        top: 0,
        data: chart_data.legendData,
      },
      xAxis: {
        type: chart_data.xAxisLabel == 'Date' ? 'category' : 'value',
        //data: categories,
        boundaryGap: false,
        splitLine: {
          show: true
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        name: chart_data.xAxisLabel,
        nameLocation: "middle",
        nameTextStyle: {
          padding: chart_data.xAxisLabel == 'Date' ? [25, 0, 0, 0] : [10, 0, 0, 0],
          color: "#0e86c2"
        },
        axisLabel: {
          interval: 0,
          rotate: chart_data.xAxisLabel == 'Date' ? 30 : 0,
          formatter: chart_data.xAxisLabelFormatter,
          color: "#0e86c2"
        }
      },
      yAxis: {
        type: chart_data.xAxisLabel == 'Date' ? 'value' : 'value',
        axisLine: {
          show: true,
          onZero: false,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        axisLabel: {
          color: "#0e86c2"
        },
        name: chart_data.yAxisLabel,
        nameLocation: "middle",
        nameTextStyle: {
          padding: [0, 0, 20, 0]
        },
        min: (value) => {
          return chart_data.xAxisLabel == 'Date' ? value.min - 5 : 0;
        },
        max: chart_data.xAxisLabel == 'Date' ? (value) => {
          return (value.max < 80 ? 80 : ((value.max / 10) + 1) * 10);
        } : undefined
      },
      series: [{
        type: 'scatter',
        data: chart_data.values,
        symbolSize: chart_data.symbolSize,
        markArea: chart_data.markArea
      }]
    };
    this.sound.next(chart)
  }

  setUtilChart(chart_data) {
    let chart = {
      title: {
        show: (chart_data.values.length === 0),
        textStyle: {
          color: '#0165c3',
          fontSize: 20
        },
        text: "No data",
        left: "center",
        top: "center"
      },
      grid: {
        left: 30,
        bottom: 30,
        right: 30,
        top: 30,
        containLabel: true
      },
      tooltip: {
        trigger: "item",
        backgroundColor: "rgb(0 0 0 / 57%)",
        textStyle: {
          color: "#fff"
        },
        confine: true,
        enterable: true,
        hideDelay: 1000,
        showDelay: 100,
        containLabel: true,
        position: (point, params, dom, rect, size) => {
          return [point[0], point[1]];
        },
        formatter: chart_data.tooltipFormatter
      },
      legend: {
        orient: 'horizontal',
        show: true,
        top: 0,
        data: chart_data.legendData,
      },
      xAxis: {
        type: chart_data.xAxisLabel == 'Date' ? 'category' : 'value',
        //data: categories,
        boundaryGap: false,
        splitLine: {
          show: true
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        name: chart_data.xAxisLabel,
        nameLocation: "middle",
        nameTextStyle: {
          padding: chart_data.xAxisLabel == 'Date' ? [25, 0, 0, 0] : [10, 0, 0, 0],
          color: "#0e86c2"
        },
        axisLabel: {
          interval: 0,
          rotate: chart_data.xAxisLabel == 'Date' ? 30 : 0,
          formatter: chart_data.xAxisLabelFormatter,
          color: "#0e86c2"
        }
      },
      yAxis: {
        type: chart_data.xAxisLabel == 'Date' ? 'value' : 'value',
        axisLine: {
          show: true,
          onZero: false,
          lineStyle: {
            color: "#0e86c2"
          }
        },
        axisLabel: {
          color: "#0e86c2"
        },
        name: chart_data.yAxisLabel,
        nameLocation: "middle",
        nameTextStyle: {
          padding: [0, 0, 20, 0]
        },
        min: (value) => {
          return chart_data.xAxisLabel == 'Date' ? value.min - 5 : 0;
        },
        max: chart_data.xAxisLabel == 'Date' ? (value) => {
          return (value.max < 80 ? 80 : ((value.max / 10) + 1) * 10);
        } : undefined
      },
      series: [{
        type: 'scatter',
        data: chart_data.values,
        symbolSize: chart_data.symbolSize,
        markArea: chart_data.markArea
      }]
    };
    this.util.next(chart)
  }

  getSoundColor(val) {
    if (val < 51) {
      return this.colors[0];
    }
    if (val > 50 && val < 66) {
      return this.colors[1];
    }
    if (val > 65 && val < 80) {
      return this.colors[2];
    }
    if (val > 79) {
      return this.colors[3];
    }
  };

  getUtilColor(val) {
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
  };

  public async getSoundUtilization(areaCategory, areaType) {
    this.isSoundLoading.next(true)
    this.isUtilLoading.next(true)
    let url = 'report-scatter-plot?pageSize=0&startDate=' + this.moment(this.start).format('YYYY-MM-DD') + '&endDate=' + this.moment(this.end).format('YYYY-MM-DD') + '&ranges[]=62&ranges[]=67&ranges[]=76&ranges[]=81&ranges[]=86&blds=';
    if (this.allBuildingIds) {
      for (let i = 0; i < this.allBuildingIds.length; i++) {
        if (i == (this.allBuildingIds.length - 1)) {
          url += this.allBuildingIds[i]
        } else {
          url += this.allBuildingIds[i] + ','
        }
      }
    }
    if (areaCategory && areaCategory != 0) {
      url += '&AreaCategoryId=' + areaCategory
    }
    if (areaType && areaType != 0) {
      url += '&AreaTypeId=' + areaType
    }

    let buildingIds = this.building == 0 ? this.allBuildingIds : [this.building];

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          let data = res.data;
          let soundCat = [], soundValue = [], utilCat = [], utilVal = [];

          data.sound && data.sound.forEach((item) => {
            item.value = parseInt(item.value);
            let itemColor = this.getSoundColor(item.value);
            soundValue.push({
              dates: item.dates,
              value: [parseInt(item.areaCount), item.value],
              label: itemColor,
              areaCount: parseInt(item.areaCount),
              color: itemColor,
              BuildingIds: buildingIds,
              AreaTypeIds: this.areaType ? [this.areaType] : this.areaTypes.map(function (am) { return am.id; }),
              itemStyle: { color: itemColor }
            });

          });

          let sound_data = {
            categories: soundCat,
            values: soundValue,
            legendData: this.legendData,
            xAxisLabel: 'Number of Areas',
            yAxisLabel: 'Decibels (dB)',
            tooltipFormatter: (params) => {
              if (!params.data.areaCount) {
                return;
              }
              let type = 'sound'
              return '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Avg. Decibels: </strong>' + params.value[1] + 'dB<br/>'
                + '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Area Count: </strong>' + params.data.areaCount + ' of ' + this.reportTotalAreaCount + ' areas<br/>'
                + '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Area Detail: ' +
                `<a href="${baseUrl}/area-details?reportType=${type}&areaCount=${params.data.areaCount}&buildingIds=${params.data.BuildingIds}&areaTypeIds=${params.data.AreaTypeIds}&startDate=${this.moment(this.start).format('YYYY-MM-DD')}&endDate=${this.moment(this.end).format('YYYY-MM-DD')}
                       &value=${params.data.value[1]}&locationName=${this.selectedLocationName}&buildingName=${this.selectedBuildingName}&areaTypeName=${this.selectedAreaTypeName}&interval=${this.dateFilter}&fromSensor=${true}" 
                      style="text-decoration:underline;color:#0086F9;font-size:13px;font-weight:400;" target="_blank">Click for detail...</a>`

            },
            symbolSize: (val, obj) => {
              return 10;
            }
          }
          this.setSoundChart(sound_data)
          this.isSoundLoading.next(false)

          data.utilization && data.utilization.forEach((item) => {
            item.value = parseInt(item.value);
            let itemColor = this.getUtilColor(item.value);
            utilVal.push({
              dates: item.dates,
              value: [parseInt(item.areaCount), parseFloat(item.value)],
              label: itemColor,
              areaCount: parseInt(item.areaCount),
              color: itemColor,
              BuildingIds: buildingIds,
              AreaTypeIds: this.areaType ? [this.areaType] : this.areaTypes.map(function (am) { return am.id; }),
              itemStyle: { color: itemColor },
            });

          });

          let util_data = {
            categories: utilCat,
            values: utilVal,
            legendData: this.legendData,
            xAxisLabel: 'Number of Areas',
            yAxisLabel: 'Utilization (%)',
            tooltipFormatter: (params) => {
              if (!params.data.areaCount) {
                return;
              }
              let type = 'utilization'
              return '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Avg. Utilization: </strong>' + params.value[1] + '%<br/>'
                + '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Area Count: </strong>' + params.data.areaCount + ' of ' + this.reportTotalAreaCount + ' areas<br/>'
                + '<span style="margin-right:5px;font-size:25px;color:' + params.color + '">\u25CF</span><strong>Area Detail: ' +
                `<a href="${baseUrl}/area-details?reportType=${type}&areaCount=${params.data.areaCount}&buildingIds=${params.data.BuildingIds}&areaTypeIds=${params.data.AreaTypeIds}&startDate=${this.moment(this.start).format('YYYY-MM-DD')}&endDate=${this.moment(this.end).format('YYYY-MM-DD')}
                         &value=${params.data.value[1]}&locationName=${this.selectedLocationName}&buildingName=${this.selectedBuildingName}&areaTypeName=${this.selectedAreaTypeName}&interval=${this.dateFilter}&fromSensor=${true}" 
                        style="text-decoration:underline;color:#0086F9;font-size:13px;font-weight:400;" target="_blank">Click for detail...</a>`

            },
            symbolSize: (val, obj) => {
              return 10;
            }
          }
          this.setUtilChart(util_data)
          this.isUtilLoading.next(false)
        },
        error: (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              this.isSoundLoading.next(false)
              this.isUtilLoading.next(false)
              this.isLoading.next(false);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              this.isSoundLoading.next(false)
              this.isUtilLoading.next(false)
              this.isLoading.next(false);
              break;
          }
        }
      }));
  }

  onLocationChanged(location) {
    this.showBuildingInfo = false
    this.building = 0
    this.sensorForm.controls['buildingId'].setValue('0');
    this.location = location
    if (this.location == 0) {
      this.selectedLocationName = 'All Locations'
      this.buildings = this.assets.buildings
      this.centerLat = 40.710610
      this.centerLong = -73.975242
      this.zoom = 3;
      this.mapBuildings = this.allMapBuildings
     
      for (let a of this.allAssets) {
          this.allBuildingIds.push(a.buildingId);
          this.allFloorIds.push(a.floorId);
      }

      this.reportTotalAreaCount = 0
      this.buildings.forEach(b => {
        this.reportTotalAreaCount += parseInt(b.sensor_area_count)
      });
      this.allFloorIds = [...new Set(this.allFloorIds)]
      this.allBuildingIds = [...new Set(this.allBuildingIds)]
      this.getAreaCategories()
      this.getAreaTypes()
      this.getUtilization(this.areaCategory, this.areaType)
      this.isLoading.next(false)
    } else {
      this.isLoading.next(true)
      this.building = 0
      this.buildings = this.assets.buildings.filter((val) => val.locationId === location);
      this.allFloorIds = []
      this.allBuildingIds = []
      this.mapBuildings = []
      this.allMapBuildings.forEach((b: any) => {
        if (b['LocationId'] === this.location) {
          this.mapBuildings.push(b)
        }
        if (Number(b['BuildingId']) == this.buildings[0].buildingId) {
          this.centerLat = +b.latlng.split(',')[0];
          this.centerLong = +b.latlng.split(',')[1];
          this.zoom = 8
        }
      })

      for (let a of this.allAssets) {
        if (a.locationId == location) {
          this.allBuildingIds.push(a.buildingId);
          this.allFloorIds.push(a.floorId);
        }
      }

      for (let [key1, l] of Object.entries(this.allLocations)) {
        for (let [key2, b] of Object.entries(this.buildings)) {
          this.allBuildingIds.push(b['buildingId'])
          if (b['buildingName'] === l['buildingName']) {
            this.allFloorIds.push(l['floorId'])
          }
        }
      }
      this.assets.locations.forEach(l => {
        if (l.locationId == this.location) {
          this.selectedLocationName = l.locationName
        }
      });
      this.reportTotalAreaCount = 0
      this.buildings.forEach(b => {
        this.reportTotalAreaCount += parseInt(b.sensor_area_count)
      });
      this.allFloorIds = [...new Set(this.allFloorIds)]
      this.allBuildingIds = [...new Set(this.allBuildingIds)]
      this.getAreaCategories()
      this.getAreaTypes()
      this.getUtilization(this.areaCategory, this.areaType)
      this.isLoading.next(false)
    }
  }

  onBuildingChanged(building) {
    this.building = building
    this.isLoading.next(true)
    if (this.building == 0) {
      this.selectedBuildingName = 'All Buildings'

      this.showBuildingInfo = false
      this.reportTotalAreaCount = this.allBuildingsSensorCount
      this.allBuildingIds = this.buildingAssets
      this.allFloorIds = this.floorAssets
      if (this.location == 0) {
        this.centerLat = 40.710610
        this.centerLong = -73.975242
        this.zoom = 3;
      } else {
        this.zoom = 8;
      }
      this.allFloorIds = []
      this.allBuildingIds = []
     
      for (let a of this.allAssets) {
        if (this.location==0 || a.locationId == this.location) {
          this.allBuildingIds.push(a.buildingId);
          this.allFloorIds.push(a.floorId);
        }
      }


      this.allFloorIds = [...new Set(this.allFloorIds)]
      this.allBuildingIds = [...new Set(this.allBuildingIds)]
      this.reportTotalAreaCount = 0
      this.buildings.forEach(b => {
        this.reportTotalAreaCount += parseInt(b.sensor_area_count)
      });

      this.getAreaCategories()
      this.getAreaTypes()
      this.getUtilization(this.areaCategory, this.areaType)
    } else {
      if (this.building) {
        this.showBuildingInfo = true
        this.reportTotalAreaCount = 0
        this.mapBuildings.forEach((b: any) => {
          if (+b['BuildingId'] == this.building) {
            this.mapBuilding = b
            this.zoom = 20;
            this.centerLat = +this.mapBuilding.latlng.split(',')[0];
            this.centerLong = +this.mapBuilding.latlng.split(',')[1];
            this.reportTotalAreaCount = parseInt(b.sensor_area_count)
          }
        })
        let url = `/reports/building-details?buildingId=${this.building}`;
        this.totalAreaCount = 0

        this.addSubscription(this.api.get(url)
          .pipe(take(1))
          .subscribe({
            next: (res) => {
              if (this.isDestroyed) {
                return;
              }
              this.buildingDetail = res.data
              this.buildingDetail.areas.forEach(area => {
                this.totalAreaCount += Number(area.total_count)
              });
            },
            error: (error) => {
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
            }
          }));

        this.allFloorIds = []
        this.allBuildingIds = [building]

        this.assets.buildings.forEach(b => {
          if (b.buildingId == this.building) {
            this.selectedBuildingName = b.buildingName
          }
        });
      
        for (let a of this.allAssets) {
          if (a.buildingId == building) {
            this.allFloorIds.push(a.floorId);
          }
        }
        this.allFloorIds = [...new Set(this.allFloorIds)]

        this.getAreaCategories()
        this.getAreaTypes()
        this.getUtilization(this.areaCategory, this.areaType)
      }
    }
    this.isLoading.next(false)
  }

  onAreaTypeChanged(areaType) {
    this.areaType = areaType
    this.areaTypes.forEach(a => {
      if (a.id == this.areaType) {
        this.selectedAreaTypeName = a.name
      }
    });
    this.isLoading.next(true)
    this.getUtilization(this.areaCategory, areaType)
    this.isLoading.next(false)
  }

  onAreaCategoryChanged(areaCategory) {
    this.areaCategory = areaCategory
    this.isLoading.next(true)
    if (this.areaCategory == 0) {
      this.areaTypes = this.allAreaTypes
    } else {
      this.areaType = null
      this.areaTypes = []
      for (let [k, c] of Object.entries(this.areaCategories)) {
        if (c['AreaCategoryId'] == areaCategory) {
          this.areaTypes = c['AreaTypes']
        }
      }
    }
    this.getUtilization(areaCategory, null)
    this.isLoading.next(false)
  }

  onDateFilterChange(filter) {
    this.dateFilter = filter
    switch (filter) {
      case 'last-7-days': {
        this.start = this.moment().subtract(7, 'days').toDate();
        this.end = this.moment().startOf('day').toDate();
        this.getBuildings(true)
        break;
      }
      case 'last-week': {
        this.start = this.moment().startOf('week').subtract(7, 'days').toDate();
        this.end = this.moment().endOf('week').subtract(7, 'days').toDate();
        this.getBuildings(true)
        break;
      }
      case 'this-month': {
        this.start = this.moment().startOf('month').toDate();
        this.end = this.moment().startOf('day').toDate();
        this.getBuildings(true)
        break;
      }
      case 'last-month': {
        var prevMonth = this.moment().subtract(1, 'month').startOf('month');
        this.start = prevMonth.toDate();
        this.end = prevMonth.endOf('month').toDate();
        this.getBuildings(true)
        break;
      }
      case 'last-3-months': {
        var prevMonth = this.moment().subtract(1, 'month').startOf('month');
        this.start = prevMonth.clone().subtract(2, 'months').startOf('month').toDate()
        this.end = prevMonth.endOf('month').toDate();
        this.getBuildings(true)
        break;
      }
      default: {
        this.start = this.moment().subtract(7, 'days').toDate();
        this.end = this.moment().startOf('day').toDate();
        this.getBuildings(true)
        break;
      }
    }
  }
  //#endregion Actions/Mutations

  //#region Observable Getters

  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isTempLoading$(): Observable<boolean> {
    return this.isTempLoading.asObservable();
  }

  public get isSoundLoading$(): Observable<boolean> {
    return this.isSoundLoading.asObservable();
  }

  public get isUtilLoading$(): Observable<boolean> {
    return this.isUtilLoading.asObservable();
  }

  public get utilization$(): Observable<any> {
    return this.utilization.asObservable();
  }

  public get occupancyTime$(): Observable<any> {
    return this.occupancyTime.asObservable();
  }

  public get avgOccupancy$(): Observable<any> {
    return this.avgOccupancy.asObservable();
  }

  public get temperature$(): Observable<any> {
    return this.temperature.asObservable();
  }

  public get sound$(): Observable<any> {
    return this.sound.asObservable();
  }

  public get util$(): Observable<any> {
    return this.util.asObservable();
  }
  //#endregion Observable Getters

  
  //#endregion Observable Getters
}
