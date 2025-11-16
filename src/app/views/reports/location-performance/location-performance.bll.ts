import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { finalize, Observable, Subject, take } from 'rxjs';
import { AssetsService } from '../../../services/assets/assets.service';
import { MapService } from '../../../services/map/map.service';
import { RangeParamValue, SystemService } from '../../../services/system/system.service';
import { copy } from '../../../utils/copy';
import { BaseReportBll } from '../base.report.bll';
import { AreaCount, BuildingTableRow, LocationDetail, Neighborhood, SensorAssets } from './location-performance.model';

@Injectable()
export class LocationPerformanceBll extends BaseReportBll {

  private loadingSubject = new Subject<boolean>();

  private isLoadingLocations = new Subject<boolean>();

  private assetsWithSensor = new Subject<void>();

  private locationChart = new Subject<any>();

  private buildingChart = new Subject<any>();

  locationForm: FormGroup;

  locationDetail: LocationDetail;
  mapLocation;
  showLocationInfo: boolean = false;
  location: string;
  locations: any[];
  buildings: any[];
  allFloorIds = [];
  mapLocations = [];
  allMapLocations = [];
  allLocations;
  sensorAssets: SensorAssets;
  allAreaCount = [];
  allpeopleCount = [];

  centerLat = 40.710610;
  centerLong = -73.975242;
  zoom = 3;

  selectedLocationName = 'All Locations';
  selectedMapLocation;

  buildingTableData: BuildingTableRow[] = [];

  areaCategories;
  areaCountByAreaCategory: string;
  areaCountByNeighborhood: string;
  areaCountsByAreaCategory: AreaCount[] = [];
  areaCountsByNeighborhood: AreaCount[] = [];

  private readonly chartConfig: any = {
    title: {
    },
    xAxis: {
      //name: 'Date',
      type: 'time',
      //nameLocation: "middle",
      nameTextStyle: {
        padding: [10, 0, 0, 0]
      },
      //boundaryGap: false,
      //splitNumber: 0,
      axisLabel: {
        //interval: 0,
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
        //interval: 0,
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

  private get lineChartCopy(): any {
    return copy(this.chartConfig);
  }

  private get stackChart(): any {
    let stackChart = copy(this.chartConfig);
    stackChart.series[0].type = 'bar';
    //stackChart.series[0].stack = 'location';
    stackChart.series[0].name = 'avg';
    stackChart.series[0].label = {
      show: true,
      position: 'top',
      color: '#000000',
      fontSize: 12,
      formatter: (d: any) => {
        return d.value[1] > 0 ? d.value[1].toFixed(0) : '';
      }
    };
    stackChart.series[1].type = 'bar';
    //stackChart.series[1].stack = 'location';
    stackChart.series[1].label = {
      show: true,
      position: 'top',
      color: '#000000',
      fontSize: 12,
      formatter: (d: any) => {
        return d.value[1] > 0 ? d.value[1].toFixed(0) : '';
      }
    };
    return stackChart;
  }

  private colors: string[] = [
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

  prevDateRange: any = {};

  get isTrendingUp(): boolean {
    return this.selectedMapLocation?.avgAreasUsedPerDay > this.selectedMapLocation?.prevAvgAreasUsedPerDay;
  }

  get trend(): string {
    const location = this.selectedMapLocation;
    const val = Math.abs(location.avgAreasUsedPerDay - location.prevAvgAreasUsedPerDay) / location.prevAvgAreasUsedPerDay;
    return (!isNaN(val) && isFinite(val)) ? `${Math.round(val * 100)}%` : '';
  }

  get colorLegends(): RangeParamValue[] {
    return this.system.performanceColorLegends;
  }

  constructor(
    injector: Injector,
    private system: SystemService,
    private assetsService: AssetsService,
    private mapService: MapService
  ) {
    super(injector);
  }

  setForm(form: FormGroup): void {
    this.locationForm = form;
  }

  public getAssetsWithSensor(): void {
    this.loadingSubject.next(true);

    const url = 'assets/get-assets-with-sensors?include_all_locations=2';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: SensorAssets) => {
          if (this.isDestroyed) {
            return;
          }
          this.sensorAssets = { ...res };
          this.allLocations = this.assetsService.getLocations({ ...res });
          this.setAssetsData([...res.data]);
          this.getLocations();
          this.assetsWithSensor.next();
        },
        error: this.errorFn
      }));
  }

  private setAssetsData(data: any[]): void {

    this.allMapLocations = [...data];
    this.buildings = [];
    this.allFloorIds = [];

    this.mapLocations = this.allMapLocations?.filter((a, index) => {
      return index === this.allMapLocations.findIndex(b => { return a.locationId === b.locationId; });
    });

    this.mapLocations.forEach((location) => {

      location.icon = { url: '../../../../assets/icons/png/marker-black.png', labelOrigin: { x: 0, y: 35 } };

      let label: google.maps.MarkerLabel = {
        color: 'white',
        fontWeight: '400',
        fontFamily: 'sans-serif',
        fontSize: '11px',
        text: location.locationName,

      }
      location.label = label;
      // Advanced marker content for MapAdvancedMarker
      location.content = this.mapService.createAdvancedContent(
        location.locationName,
        location.icon.url,
        { color: 'white', fontWeight: '400', fontFamily: 'sans-serif', fontSize: '11px' }
      );

      this.allFloorIds.push(location.floorId)

    });

    this.locations = this.allLocations?.filter((a, index) => {
      return index === this.allLocations.findIndex(b => { return a.locationId === b.locationId; });
    });

    data.forEach(item => {
      if (!this.buildings.find((b: any) => b.buildingId == item.buildingId)) {
        this.buildings.push(item);
      }
    });
  }

  public async getLocations() {
    this.isLoadingLocations.next(true);

    this.allAreaCount = await this.getAreaCount(null, null, 'LocationId');

    this.allpeopleCount = await this.getPeopleCount(null, null, 'LocationId');

    this.calculateLocationProps();

    if (this.showLocationInfo) {
      this.setLocationDetail();
    }
    this.isLoadingLocations.next(false);
  }

  private calculateLocationProps() {
    this.mapLocations.forEach((mapLocation) => {
      let ppls = this.allpeopleCount.filter(item => item.LocationId == mapLocation.locationId);
      let peakAvgPpl = 0, peakPeople = 0;
      ppls.forEach((item) => {
        const weekday = this.weekdayList.find(day => day.label == this.moment(item.date, 'YYYY-MM-DD').format('ddd')).value;
        if (this.weekdays.includes(weekday)) {
          peakAvgPpl = item.avgPeople > peakAvgPpl ? item.avgPeople : peakAvgPpl;
          peakPeople = item.peakPeople > peakPeople ? item.peakPeople : peakPeople;
        }
      });
      mapLocation.peakAvgPeople = Math.round(peakAvgPpl);
      mapLocation.peakPeople = Math.round(peakPeople);

      let location = this.allAreaCount.find(item => item.LocationId == mapLocation.locationId);
      mapLocation.totalCapacity = location?.totalCapacity || 0;
      mapLocation.areaCount = location?.areaCount || 0;
      mapLocation.usedAreaCount = location?.usedAreaCount || 0;
      //mapLocation.perDayAreaCount = location.perDayAreaCount;
      mapLocation.avgAreaWasted = location ? location?.areaCount - location?.usedAreaCount : 0;
    });
  }

  async clickLocation(locationId: string, _onQuery?: boolean) {

    this.showLocationInfo = true;

    this.location = locationId;
    this.locationForm.controls['locationId'].setValue(this.location);

    //if (onQuery) {
    // Initial ionChange event not called
    const event = { detail: { value: this.location } };
    this.onLocationChanged(event);
    //}

    this.loadingSubject.next(true);

    this.allpeopleCount = await this.getPeopleCount(null, null, 'LocationId');

    this.calculateLocationProps();

    this.setLocationDetail();

    this.getAreaCategories().then(() => {
      this.loadLocationChart();
      this.loadBuildingChart();
      this.loadAreaCountsByAreaCategory();
      this.loadAreaCountsByNeighborhood();
    });
  }

  onCloseLocationInfo() {
    this.showLocationInfo = false;
  }

  onLocationChanged(event: any): void {
    this.location = event?.detail?.value;
    this.buildings = [];
    this.allMapLocations.forEach(x => {
      if (x.locationId == this.location && !this.buildings.find((b: any) => b.buildingId == x.buildingId)) {
        this.buildings.push(x);
      }
    });

    this.allFloorIds = [];

    this.sensorAssets.data.forEach(l => {
      if (this.location == l.locationId) {
        this.allFloorIds.push(l.floorId);
      }
    });

    this.allFloorIds = [...new Set(this.allFloorIds)];
  }

  onTimesSelect(event: any): void {
    this.timeChanged = true;
    this.startTime = event.startTime;
    this.endTime = event.endTime;
    this.timeError = event.error;
    this.getLocations();
  }

  private loadLocationChart(): void {

    this.selectedLocationName = this.allLocations.find(item => item.locationId == this.location).locationName;
    this.selectedMapLocation = this.mapLocation;
    this.areaCountByAreaCategory = this.selectedLocationName;
    this.areaCountByNeighborhood = this.selectedLocationName;

    let sTime = this.moment(this.startTime, 'hh:mm a').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm a').format('hh:mm A');

    const url = `report-location-performance/avg-peak-people?locationId=${this.location}&groupBy=LocationId&startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
      '&weekdays[]='
    )}`;

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          let avgPeopleData = res.data;

          let locationData = {
            seriesOneData: [],
            seriesTwoData: [],
            legend: ['Avg. People', 'Peak People'],
            yAxisFormatter: (value) => {
              return value;
            }
          }
          let totalAvgPeople = 0, dayCount = 0;
          for (const m = this.moment(this.dateRange.from); m.isSameOrBefore(this.moment(this.dateRange.to)); m.add(1, 'days')) {
            let util = avgPeopleData.find((item) => item.date == m.format('YYYY-MM-DD'));
            let weekday = this.weekdayList.find(day => day.label == m.format('ddd')).value;
            if (this.weekdays.includes(weekday)) {
              const date = m.format('YYYY-MM-DD'), avgPeople = util ? parseFloat(util.avgPeople) : 0, peakPeople = util ? parseInt(util.peakPeople) : 0;
              totalAvgPeople += avgPeople;
              dayCount++;
              locationData.seriesOneData.push([date, avgPeople]);
              locationData.seriesTwoData.push([date, peakPeople]);
            }
          }

          this.mapLocation.avgAreasUsedPerDay = Math.round(totalAvgPeople && dayCount ? totalAvgPeople / dayCount : 0);

          const locationChart = this.stackChart;
          locationChart.xAxis.type = locationData.seriesOneData.length < 8 ? 'category' : 'time',
            locationChart.legend.data = locationData.legend;
          locationChart.legend.bottom = 0;
          locationChart.series[0].name = locationData.legend[0]

          locationChart.series[0].data = locationData.seriesOneData

          locationChart.series[1].name = locationData.legend[1]

          locationChart.series[1].data = locationData.seriesTwoData
          locationChart.yAxis.axisLabel.formatter = locationData.yAxisFormatter
          locationChart.title = {
            text: 'Avg. / Peak People per Day',
            textStyle: {
              color: '#000000',
              fontSize: 16
            },
            left: "center",
            top: "top"
          }
          this.locationChart.next(locationChart);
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


    const prevDateRange: any = {};
    const day = this.moment(this.dateRange.to).diff(this.moment(this.dateRange.from), 'days');
    if (day < 7) {
      prevDateRange.from = this.moment(this.dateRange.from).subtract(7, 'days').format('MM-DD-YY');
      prevDateRange.to = this.moment(prevDateRange.from, 'MM-DD-YY').add(day, 'days').format('MM-DD-YY');
    } else if (day >= 30 && day <= 31) {
      prevDateRange.from = this.moment(this.dateRange.from).subtract(1, 'months').startOf('month').format('MM-DD-YY');
      prevDateRange.to = this.moment(prevDateRange.from, 'MM-DD-YY').endOf('month').format('MM-DD-YY');
    } else {
      prevDateRange.from = this.moment(this.dateRange.from).subtract(day + 1, 'days').format('MM-DD-YY');
      prevDateRange.to = this.moment(this.dateRange.to).subtract(day + 1, 'days').format('MM-DD-YY');
    }
    this.prevDateRange = prevDateRange;

    const startDate = this.moment(prevDateRange.from, 'MM-DD-YY').format('YYYY-MM-DD');
    const endDate = this.moment(prevDateRange.to, 'MM-DD-YY').format('YYYY-MM-DD');

    const reportUrl: string = `report-location-performance/avg-peak-people?locationId=${this.location}&groupBy=LocationId&startDate=${startDate}&endDate=${endDate}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
      '&weekdays[]='
    )}`;

    this.addSubscription(this.api.get(reportUrl)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }
          let avgPeopleData = res.data;
          let totalAvgPeople = 0, dayCount = 0;

          const from = this.moment(prevDateRange.from, 'MM-DD-YY');
          const to = this.moment(prevDateRange.to, 'MM-DD-YY');

          for (const m = from; m.isSameOrBefore(to); m.add(1, 'days')) {
            const util = avgPeopleData.find((x: any) => x.date == m.format('YYYY-MM-DD'));
            const weekday = this.weekdayList.find(day => day.label == m.format('ddd')).value;
            if (this.weekdays.includes(weekday)) {
              const avgPeople = util ? parseFloat(util.avgPeople) : 0;
              totalAvgPeople += avgPeople;
              dayCount++;
            }
          }
          this.mapLocation.prevAvgAreasUsedPerDay = Math.round(totalAvgPeople / dayCount);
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
  }

  private async loadBuildingChart() {

    let sTime = this.moment(this.startTime, 'hh:mm a').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm a').format('hh:mm A');

    let url = `report-location-performance/avg-peak-people?locationId=${this.location}&groupBy=BuildingId&startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
      '&weekdays[]='
    )}`;

    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res) => {
          if (this.isDestroyed) {
            return;
          }

          let avgPeopleData = res.data;

          let buildingData = {
            seriesOneData: [],
            seriesTwoData: [],
            legend: ['Average People', 'Peak People'],
            yAxisFormatter: (value) => {
              return value;
            }
          }

          const buildingChart = this.lineChartCopy;
          buildingChart.legend.data = [];
          buildingChart.legend.bottom = 0;
          buildingChart.series = [];
          buildingChart.yAxis.axisLabel.formatter = buildingData.yAxisFormatter;
          buildingChart.grid.bottom = this.buildings.length > 2 ? (this.buildings.length / 2) * 25 : 35;
          buildingChart.title = {
            text: 'Avg. / Peak People',
            textStyle: {
              color: '#000000',
              fontSize: 16
            },
            left: "left",
            top: "top"
          }

          let dates = [];
          for (const m = this.moment(this.dateRange.from); m.isSameOrBefore(this.moment(this.dateRange.to)); m.add(1, 'days')) {
            let weekday = this.weekdayList.find(day => day.label == m.format('ddd')).value;
            if (this.weekdays.includes(weekday)) {
              dates.push(m.format('YYYY-MM-DD'));
            }
          }
          buildingChart.xAxis.type = dates.length < 8 ? 'category' : 'time',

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

              buildingChart.legend.data.push(building.buildingName + '(Avg.)');

              buildingChart.series.push({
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

              buildingChart.legend.data.push(building.buildingName + '(Peak)');
              buildingChart.series.push({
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
          this.buildingChart.next(buildingChart);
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

    //Building Table Data
    let buildings = await this.getAreaCount(this.location, null, 'BuildingId');
    this.buildingTableData = [];
    this.buildings.forEach((b: any) => {
      let item = buildings.find(itm => itm.BuildingId == b.buildingId);
      this.buildingTableData.push({
        BuildingId: b.buildingId,
        buildingName: b.buildingName,
        avgAreaUsed: item?.usedAreaCount || 0,
        totalAreaCount: item?.areaCount || 0,
        headcount: item?.headcount || 0
      });
    });
  }

  public async loadAreaCountsByAreaCategory() {

    if (this.areaCountByAreaCategory !== this.selectedLocationName) {
      this.loadingSubject.next(true);
    }

    let areaCountData = await this.getAreaCount(this.location, this.areaCountByAreaCategory !== this.selectedLocationName ? this.areaCountByAreaCategory : null, 'AreaCategoryId');

    this.areaCountsByAreaCategory = [];
    this.areaCategories.forEach(item => {
      let value = areaCountData.find(i => i.AreaCategoryId == item.AreaCategoryId);
      if (value) {
        let total = value ? value.areaCount : 0, used = value ? value.usedAreaCount : 0, usedPercent = Math.round(total && used ? (used / total) * 100 : 0);
        this.areaCountsByAreaCategory.push({
          name: item.categoryName,
          used: used,
          total: total,
          usedPercent: usedPercent,
          peak: value ? value.peakAreaCount : 0,
          cols: 1,
          rows: 1
        });
      }
    });

    this.areaCountsByAreaCategory = this.areaCountsByAreaCategory.sort((a, b) => { return a.usedPercent > b.usedPercent ? -1 : 1; });

    if (this.areaCountByAreaCategory !== this.selectedLocationName) {
      this.loadingSubject.next(false);
    }

  }

  public async loadAreaCountsByNeighborhood() {
    if (this.areaCountByNeighborhood !== this.selectedLocationName) {
      this.loadingSubject.next(true);
    }

    let areaCountData = await this.getAreaCount(this.location, this.areaCountByNeighborhood !== this.selectedLocationName ? this.areaCountByNeighborhood : null, 'NeighborhoodId');

    this.areaCountsByNeighborhood = [];
    let assets = this.sensorAssets.data.filter(item => item.locationId == this.location);
    let neighborhoods: Neighborhood[] = [];
    assets.forEach(item => {
      neighborhoods = neighborhoods.concat(item.neighborhoods);
    });
    neighborhoods.forEach(item => {
      if (item) {
        let value = areaCountData.find(i => i.NeighborhoodId == item.id);
        if (value && !this.areaCountsByNeighborhood.find(i => i.name == item.name)) {
          let total = value ? value.areaCount : 0, used = value ? value.usedAreaCount : 0, usedPercent = Math.round(total && used ? (used / total) * 100 : 0);
          this.areaCountsByNeighborhood.push({
            name: item.name,
            used: used,
            total: total,
            usedPercent: usedPercent,
            peak: value ? value.peakAreaCount : 0,
            cols: 1,
            rows: 1
          });
        }
      }
    });
    this.areaCountsByNeighborhood = this.areaCountsByNeighborhood.sort((a, b) => { return a.usedPercent > b.usedPercent ? -1 : 1; });

    if (this.areaCountByNeighborhood !== this.selectedLocationName) {
      this.loadingSubject.next(false);
    }

  }

  private async getAreaCount(locationId, buildingId, groupBy): Promise<any[]> {

    let sTime = this.moment(this.startTime, 'hh:mm a').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm a').format('hh:mm A');

    let url = `report-location-performance/get-area-count?groupBy=${groupBy}&startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
      '&weekdays[]='
    )}`;
    if (locationId) {
      url += `&locationId=${locationId}`;
    }
    if (buildingId) {
      url += `&BuildingId=${buildingId}`;
    }
    return new Promise((resolve, reject) => {
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            let areaCountData = res.data;
            resolve(areaCountData);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case HttpStatusCode.BadRequest:
                reject(error);
                break;
              default:
                reject(error);
                break;
            }
          }
        }));
    });
  }

  private async getPeopleCount(locationId, buildingId, groupBy): Promise<any[]> {

    let sTime = this.moment(this.startTime, 'hh:mm a').format('hh:mm A');
    let eTime = this.moment(this.endTime, 'hh:mm a').format('hh:mm A');

    let url = `report-location-performance/avg-peak-people?groupBy=${groupBy}&startDate=${this.moment(
      this.dateRange.from
    ).format('YYYY-MM-DD')}&endDate=${this.moment(this.dateRange.to).format(
      'YYYY-MM-DD'
    )}&startTime=${sTime}&endTime=${eTime}&weekdays[]=${this.weekdays.join(
      '&weekdays[]='
    )}`;
    if (locationId) {
      url += `&locationId=${locationId}`;
    }
    if (buildingId) {
      url += `&BuildingId=${buildingId}`;
    }
    return new Promise((resolve, reject) => {
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            let peopleCountData = res.data;
            resolve(peopleCountData);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case HttpStatusCode.BadRequest:
                reject(error);
                break;
              default:
                reject(error);
                break;
            }
          }
        }));
    });
  }

  private async getAreaCategories() {

    let url = 'assets/area-categories-v2?include_capacity=1&include_area_type=1';
    if (this.allFloorIds) {
      url += `&floorIds[]=${this.allFloorIds.join('&floorIds[]=')}`;
    }

    return new Promise((resolve, reject) => {
      this.addSubscription(this.api.get(url)
        .pipe(take(1))
        .subscribe({
          next: (res) => {
            if (this.isDestroyed) {
              return;
            }
            this.areaCategories = res.items.map((obj) => { return { AreaCategoryId: obj.AreaCategoryId, categoryName: obj.categoryName, AreaTypes: obj.areaTypes } })
            resolve(this.areaCategories);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case HttpStatusCode.BadRequest:
                reject(error);
                break;
              default:
                reject(error);
                break;
            }
          }
        }));
    });
  }

  private setLocationDetail() {
    this.mapLocations.forEach((location: any) => {
      if (location.locationId == this.location) {
        this.mapLocation = location;
        this.zoom = 10;
        this.centerLat = +this.mapLocation.buildingLatLng.split(',')[0];
        this.centerLong = +this.mapLocation.buildingLatLng.split(',')[1];
        this.locationDetail = {
          LocationId: location.locationId,
          locationName: location.locationName,
          totalAreaCount: location.areaCount,
          avgAreaUsed: location.usedAreaCount,
          avgAreaWasted: location.avgAreaWasted
        }
        return;
      }
    });
  }
  //#endregion Actions/Mutations

  //#region Observable Getters

  public get isLoading$(): Observable<boolean> {
    return this.loadingSubject.asObservable();
  }

  public get isLoadingLocations$(): Observable<boolean> {
    return this.isLoadingLocations.asObservable();
  }

  public get assetsWithSensor$(): Observable<any> {
    return this.assetsWithSensor.asObservable();
  }

  public get locationChart$(): Observable<any> {
    return this.locationChart.asObservable();
  }

  public get buildingChart$(): Observable<any> {
    return this.buildingChart.asObservable();
  }
  //#endregion Observable Getters

  getColor(value: any): string | undefined {
    return this.system.getPerformanceColor(value);
  }



}
