import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { copy } from '../../../utils/copy';
import { isFloat } from '../../../utils/utils';
import { BaseReportBll } from '../base.report.bll';
import { sensorAssets } from './area-occupancy-full.model';

@Injectable()
export class AreaOccupancyFullBll extends BaseReportBll {

  location: string;

  building: string;

  allAreaTypes: any[] = [];

  areas: any[] = [];

  selectedFloors: string[] = [];

  selectedAreaTypes: any[] = [];

  selectedAreas: any[] = [];

  assets: { [key: string]: any[] } = {
    locations: [],
    buildings: [],
    floors: [],
    areaCategories: [],
    areaTypes: [],
    areas: []
  };

  private allLocations: any[];

  private allBuildings: any[];

  private allFloors: any[];

  private params: { [key: string]: any } = {
    location: '',
    building: '',
    interval: '',
    startDate: this.moment(new Date(), 'YYYY-MM-DD'),
    endDate: this.moment(new Date(), 'YYYY-MM-DD'),
    startTime: '08:00 AM',
    endTime: '05:00 PM',
    areas: []
  };

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private responseLoadingSubject = new Subject<boolean>();
  public isResponseLoading$ = this.responseLoadingSubject.asObservable();

  private occupancyChartSubject = new Subject<any>();
  public occupancyChart$ = this.occupancyChartSubject.asObservable();

  private tableDataSubject = new Subject<any>();
  public tableData$ = this.tableDataSubject.asObservable();

  get canSearch(): boolean {
    return !!this.location && this.selectedFloors?.length > 0 && this.weekdays.length > 0 && this.allAreaTypes.length > 0 && !this.dateError && !this.timeError;
  }

  constructor(injector: Injector) {
    super(injector);
  }

  onSearch(): void {
    this.loadReports();
    this.storage.saveReportsWeekdays(this.weekdays);
    this.storage.saveReportsData({
      location: this.location,
      building: this.building
    });
  }

  private calculateInterval(): string {
    let interval: string;
    const dayDiff = this.moment(this.dateRange.to).diff(this.moment(this.dateRange.from), 'days') + 1;
    const hoursDiff = this.moment(this.endTime, 'hh:mm A').diff(this.moment(this.startTime, 'hh:mm A'), 'hours');
    if (dayDiff * hoursDiff > 100) {
      interval = '1d';
    }
    return interval || '60m';
  }

  private loadReports(): void {
    this.params.location = this.location;
    this.params.building = this.building;
    this.params.areas = copy(this.areas);
    this.params.startDate = this.moment(this.dateRange.from);
    this.params.endDate = this.moment(this.dateRange.to);
    this.params.interval = this.calculateInterval();

    let areaTypes = [];
    let areaTypesforApi = [];
    let areasforApi = [];
    for (let i of this.areas) {
      for (let k of this.selectedAreas) {
        if (k == i.id) {
          areaTypes.push(i.AreaTypeId);
        }
      }
    }
    areaTypes = [...new Set(areaTypes)];
    if (this.selectedAreaTypes.length < 1) {
      this.allAreaTypes.forEach((a: any) => {
        areaTypesforApi.push(a.AreaTypeId);
      });
    } else {
      areaTypesforApi = this.selectedAreaTypes;
    }
    if (this.selectedAreas.length < 1) {
      this.params.areas.forEach((a: any) => {
        areasforApi.push(a.id);
      });
    } else {
      areasforApi = this.selectedAreas;
    }

    const startDate = this.moment(this.dateRange.from).format('YYYY-MM-DD');
    const endDate = this.moment(this.dateRange.to).format('YYYY-MM-DD');
    const startTime = this.moment(this.startTime, 'hh:mm A').format('hh:mm A');
    const endTime = this.moment(this.endTime, 'hh:mm A').format('hh:mm A');

    this.responseLoadingSubject.next(true);
    let url: string = 'report-area-occupancy';
    url = `${url}?startDate=${startDate}&endDate=${endDate}`;
    url = `${url}&startTime=${startTime}&endTime=${endTime}`;
    url = `${url}&weekdays[]=${this.weekdays.join('&weekdays[]=')}`;
    url = `${url}&interval=60m&BuildingId=${this.building}`;
    url = `${url}&floorIds[]=${this.selectedFloors.join('&floorIds[]=')}`;
    url = `${url}&ats=${areaTypesforApi}&ars=${areasforApi}`;

    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.responseLoadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res) {
            const data = res?.items || [];
            this.initializeChart(data);
          }
        },
        error: this.errorFn
      }), 'reportsSub');
  }

  loadSensorAssets(): void {
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=1&only_xovis_sensor=1';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: sensorAssets) => {
          if (this.isDestroyed) {
            return;
          }
          const assets = { locations: [], buildings: [], floors: [] };

          assets.locations = res.data.map((x) => { return { locationId: x.locationId, locationName: x.locationName }; });
          assets.buildings = res.data.map((x) => { return { locationId: x.locationId, buildingId: x.buildingId, buildingName: x.buildingName }; });
          assets.floors = res.data.map((x) => { return { buildingId: x.buildingId, floorId: x.floorId, floorName: x.floorName }; });

          assets.locations = assets.locations.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === assets.locations.findIndex(x => {
              return JSON.stringify(x) === _thing;
            });
          });

          assets.buildings = assets.buildings.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === assets.buildings.findIndex(x => {
              return JSON.stringify(x) === _thing;
            });
          });

          assets.floors = assets.floors.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return index === assets.floors.findIndex(x => {
              return JSON.stringify(x) === _thing;
            });
          });

          this.allBuildings = assets.buildings;
          this.allFloors = assets.floors;
          this.allLocations = assets.locations;

          this.assets.locations = copy(this.allLocations);
          this.assets.buildings = copy(this.allBuildings);
          this.assets.floors = copy(this.allFloors);

          if (this.assets.floors) {
            this.restoreLocation();
          }
        },
        error: this.errorFn
      }), 'assetsSub');
  }

  private restoreLocation(): void {
    this.storage.getReportsData().then((data: any) => {
      if (data) {
        const loc = data.location;
        if (loc && this.assets?.locations?.length) {
          const storageLocation = this.assets.locations.find((x: any) => x.locationId == loc);
          if (storageLocation) {
            this.location = storageLocation.locationId;
          }
        }
      }
    });
  }

  onLocationChanged(): void {
    let reset = true;
    if (this.location && this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter((x: any) => x.locationId == this.location);
      if (this.assets.buildings.length == 1) {
        reset = false;
        this.building = this.assets.buildings[0].buildingId;
      }
    }
    if (this.building && reset) {
      this.building = null;
    }
  }

  onBuildingChanged(): void {
    if (this.allFloors && this.building) {
      const floors = this.allFloors.filter((x: any) => x.buildingId == this.building);
      this.assets.floors = floors;
      this.selectedFloors = floors.map((x: any) => x.floorId);
    } else if (!this.building) {
      this.selectedFloors = [];
    }
  }

  onFloorsSelected(): void {
    if (!this.selectedFloors?.length) {
      this.assets.areaTypes = [];
      this.selectedAreaTypes = [];
      return;
    }
    this.loadAreaTypes();
    this.loadAreaCategories();
  }

  onAreaTypeSelected(): void {
    const areas = this.assets?.areas || [];
    const ids = this.selectedAreaTypes || [];
    if (ids.length) {
      this.areas = areas.filter((x: any) => ids.includes(x.areaTypeId));
    } else {
      this.areas = areas;
    }
    this.selectedAreas = this.areas.map((x: any) => x.id);
  }

  private loadAreaTypes(): void {
    this.loadingSubject.next(true);
    const url = `assets/area-types-v2?floorIds[]=${this.selectedFloors.join('&floorIds[]=')}&with_line_counter_sensor=1`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadAreas()))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.allAreaTypes = res?.data || [];
          this.assets.areaTypes = this.allAreaTypes;
          this.selectedAreaTypes = this.allAreaTypes.map((x: any) => x.AreaTypeId);
        },
        error: this.errorFn
      }), 'areaTypesSub');
  }

  private loadAreas(): void {
    const url = `assets/get-areas?floorId=${this.selectedFloors}&with_sensor=0&with_line_counter_sensor=1&with_amenities=0&with_sensor_list=0`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const areas = res?.items || [];
          this.areas = areas;
          this.assets.areas = areas;
          this.selectedAreas = areas.map((x: any) => x.id);
        },
        error: this.errorFn
      }), 'areasSub');
  }

  private loadAreaCategories(): void {
    const url: string = `assets/area-categories-v2?floorIds[]=${this.selectedFloors.join('&floorIds[]=')}&include_capacity=1&with_line_counter_sensor=1`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.assets.areaCategories = res?.items || [];
        },
        error: this.errorFn
      }), 'areaCategoriesSub');
  }

  private getLocationName(id: number | string): string {
    return this.allLocations?.find(x => x.locationId == id)?.locationName || '';
  }

  private getBuildingName(id: number | string): string {
    return this.assets?.buildings?.find(x => x.buildingId == id)?.buildingName || '';
  }

  private getFloorName(id: number | string): string {
    return this.assets?.floors?.find(x => x.floorId == id)?.floorName || '';
  }

  private getAreaTypeName(id: number | string): string {
    return this.assets?.areaTypes?.find(x => x.AreaTypeId == id)?.AreaTypeName || '';
  }

  private getAreaCategoryName(id: number | string): string {
    return this.assets?.areaCategories?.find(x => x.AreaCategoryId == id)?.categoryName || '';
  }

  private initializeChart(areaOccupancyData: any): void {

    const colors = ['#00C0C1', '#B098D6', '#43A8E8', '#FFB07A', '#ae1029', '#0065c2', '#9876aa', '#fb8649', '#d35b5c', '#3399CC'];
    const occupancy = {
      xAxisData: [],
      barChartData: [],
      avgOccData: [],
      areaDataSeries: [],
      legend: {
        top: 'top',
        data: ['In Count'],
        selected: { 'In Count': true }
      },
      showLabel: true,
      interval: '60m',
      endTime: '05:00 PM',
      formatter: (params: any) => {
        const m = this.moment(new Date(params[0].axisValue));
        const date = m.format('MM/DD/YYYY hh:mm A');
        let tooltip = '<div style="margin-left:3px;"><strong>Date:</strong> ' + date + '</div>';
        params.forEach((item: any) => {
          const val = item.value;
          if (val > 0) {
            tooltip += '<span style="font-size:25px;color:' + item.color + '">\u25CF</span><strong>' + item.seriesName + ' :</strong> ' + (isFloat(val) ? val.toFixed(1) : val) + '<br/>';
          }
        });
        return tooltip;
      },
      yAxisFormatter: (value: any) => {
        return value;
      }
    };

    const locationName = this.getLocationName(this.params.location);
    const buildingName = this.getBuildingName(this.params.building);
    occupancy.interval = this.params.interval;
    occupancy.endTime = this.params.endTime;
    occupancy.legend = {
      top: 'top',
      data: ['In Count'],
      selected: { 'In Count': true }
    };

    const responseData = [];
    const result = groupBy(areaOccupancyData, 'AreaId');



    Object.entries(result).forEach((item, index) => {
      const areaId = item[0];
      let areaDataArr: any = item[1];
      occupancy.xAxisData = [];
      occupancy.barChartData = [];
      const areaName = this.assets.areas.find(item => item.id == areaId)?.name;
      const areaSeries = {
        name: areaName + (occupancy.interval == '1d' ? '(Peak)' : ''),
        type: 'line',
        data: [],
        itemStyle: { color: colors[index] }
      };

      let prevDate = '';
      let areaOccupancy = 0;
      let areaInCount = 0;
      let startTime = this.moment(this.startTime, 'hh:mm A');
      let endTime = this.moment(this.endTime, 'hh:mm A');

      if (occupancy.interval == '1d') {
        let dayDataArray: any[] = [];
        for (const m = this.moment(this.dateRange.from); m.isSameOrBefore(this.moment(this.dateRange.to)); m.add(1, 'days')) {
          let weekday = this.weekdayList.find(day => day.label == m.format('ddd')).value, currDay = m.format('YYYY-MM-DD'), dayData: any = {};
          if (this.weekdays.includes(weekday)) {
            let dataArray = areaDataArr.filter(item => this.moment(item.startTs).format('YYYY-MM-DD') == currDay);
            if (dataArray) {
              let inCount = 0, outCount = 0, peakOccupancy = 0, areaOccupancy = null;
              dataArray.forEach((a: any) => {
                dayData = { ...a };
                if (areaOccupancy == null) {
                  areaOccupancy = a.occupancy;
                } else {
                  areaOccupancy = areaOccupancy + a.inCount - a.outCount;
                }
                if (areaOccupancy < 0) {
                  areaOccupancy = 0;
                }
                if (a.endTs && a.startTs && this.moment(a.endTs.split(' ')[1], 'HH:mm:ss').diff(startTime) > 0 && this.moment(a.startTs.split(' ')[1], 'HH:mm:ss').diff(endTime) < 0) {
                  inCount += a.inCount;
                  outCount += a.outCount;
                  peakOccupancy = areaOccupancy > peakOccupancy ? areaOccupancy : peakOccupancy;
                }
              });
              dayData.startTs = currDay + ' ' + startTime.format('HH:mm:ss');
              dayData.endTs = currDay + ' ' + endTime.format('HH:mm:ss');
              dayData.inCount = inCount;
              dayData.outCount = outCount;
              dayData.occupancy = peakOccupancy;
              dayDataArray.push(dayData);
            }
          }
        }
        areaDataArr = dayDataArray;
      }

      areaDataArr.forEach((a: any) => {
        if (!a) {
          return;
        }
        const dateChanged = prevDate != this.moment(a.startTs).format('YYYY-MM-DD');
        if (dateChanged) {
          prevDate = this.moment(a.startTs).format('YYYY-MM-DD');
          areaOccupancy = a.occupancy;
          areaInCount = a.inCount;
        } else {
          areaOccupancy = areaOccupancy + a.inCount - a.outCount;
          areaInCount = areaInCount + a.inCount;
        }
        if (areaOccupancy < 0) {
          areaOccupancy = 0;
        }
        a.areaOccupancy = areaOccupancy;
        a.areaInCount = areaInCount;

        if (this.moment(a.endTs.split(' ')[1], 'HH:mm:ss').diff(startTime) > 0 && this.moment(a.startTs.split(' ')[1], 'HH:mm:ss').diff(endTime) < 0) {
          a.locationName = locationName;
          a.buildingName = buildingName;
          a.floorName = this.getFloorName(a.FloorId);
          a.areaTypeName = this.getAreaTypeName(a.AreaTypeId);
          a.categoryName = this.getAreaCategoryName(a.AreaCategoryId);
          a.areaName = areaName;

          occupancy.xAxisData.push(a.endTs);
          if (occupancy.interval == '1d') {
            occupancy.barChartData.push(a.inCount);
          }
          areaSeries.data.push(a.areaOccupancy);
          responseData.push({
            'StartTs': this.moment(a.startTs).format('MM-DD-YYYY hh:mm A'),
            'EndTs': this.moment(a.endTs).format('MM-DD-YYYY hh:mm A'),
            'LocationName': a.locationName,
            'BuildingName': a.buildingName,
            'FloorName': a.floorName,
            'AreaName': a.areaName,
            'AreaType': a.areaTypeName,
            'AreaCategory': a.categoryName,
            'InCount': a.inCount,
            'OutCount': a.outCount,
            'Occupancy': a.areaOccupancy,
            'Capacity': a.capacity
          });
        }
      });

      occupancy.legend.data.push(areaName + (occupancy.interval == '1d' ? '(Peak)' : ''));
      occupancy.legend.selected[areaName] = true;
      occupancy.areaDataSeries.push(areaSeries);
    });

    if (occupancy.interval != '1d') {
      occupancy.xAxisData.forEach(((endTs, _index) => {
        const totalIncount = areaOccupancyData.filter((i: any) => i.endTs == endTs).map((o: any) => o.inCount).reduce((a: any, c: any) => a + c);
        occupancy.barChartData.push(totalIncount);
      }));
    }

    const series = [];
    series.push({
      type: 'bar',
      name: occupancy.legend.data[0],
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
    });
    series.push(...occupancy.areaDataSeries);
    this.tableDataSubject.next(responseData);
    this.setAreaOccupancyChart(occupancy, series);
  }

  private setAreaOccupancyChart(occupancy: any, series: any[]): void {

    const chartConfig: any = {
      xAxis: {
        type: 'category',
        nameLocation: 'middle',
        nameTextStyle: {
          color: '#0e86c2',
          padding: [10, 0, 0, 0]
        },
        axisLine: {
          show: true,
          lineStyle: {
            color: '#0e86c2'
          }
        },
        boundaryGap: true,
        splitNumber: 0,
        data: occupancy.xAxisData,
        axisLabel: {
          color: '#0e86c2',
          interval: 0,
          rotate: 60,
          showMinLabel: true,
          showMaxLabel: true,
          formatter: (value: any, _index: number) => {
            const label = this.moment(value, 'YYYY-MM-DD HH:mm:ss').format('MM/DD/YY hh:mm A');
            const firstEndTime = this.moment(occupancy.xAxisData[0], 'YYYY-MM-DD HH:mm:ss').format('hh:mm A');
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
          color: '#0e86c2',
          lineHeight: 56,
          verticalAlign: 'bottom',
          fontFamily: 'Helvetica Neue, Helvetica, PingFang SC, Hiragino Sans GB, Microsoft YaHei, Arial, sans-serif',
          fontWeight: 'bold',
          fontSize: 12,
          padding: [20, 0, 0, 0]
        },
        offset: 0,
        min: 0,
        axisLabel: {
          color: '#0e86c2'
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
        backgroundColor: 'rgb(0 0 0 / 57%)',
        textStyle: {
          color: '#fff'
        },
      },
      legend: occupancy.legend,
      series: series,
      interval: occupancy.interval
    };
    this.occupancyChartSubject.next(chartConfig);
  }
}

function groupBy(array: any[], key: string): any {
  // Return the end result
  return array.reduce((result, currentValue) => {
    // If an array already present for key, push it to the array. Else create an array and push the object
    (result[currentValue[key]] = result[currentValue[key]] || []).push(
      currentValue
    );
    // Return the current iteration `result` value, this will be taken as next iteration `result` value and accumulate
    return result;
  }, {}); // empty object is the initial value for result object
}
