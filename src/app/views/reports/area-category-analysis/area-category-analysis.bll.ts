import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { DateRange, DatesSelection } from '../../../commons/dates';
import { Weekday } from '../../../commons/days';
import { RangeParamValue, SystemService } from '../../../services/system/system.service';
import { addZeroBeforeNumber, celsiusToFahrenheit } from '../../../utils/utils';
import { BaseReportBll } from '../base.report.bll';
import {
  AreaCategory,
  AreaCategoryUtilization,
  AreaCategoryUtilizationVM,
  AreaType,
  AreaTypeInner,
  AreaTypeUtilization,
  AreaTypeUtilizationVM,
  AreaUtilization,
  AreaUtilizationVM,
  Utilization
} from './area-category-analysis.model';

const NA: string = 'N/A';

@Injectable()
export class AreaCategoryAnalysisBll extends BaseReportBll {

  utilization: Utilization;

  popularTimes: any; // for all weekdays

  mostUtilizedArea: AreaUtilizationVM;

  selectedDay: Weekday;

  tempInF: boolean = true;

  readonly days: Weekday[] = [
    { label: 'Sunday', value: 6 },
    { label: 'Monday', value: 0 },
    { label: 'Tuesday', value: 1 },
    { label: 'Wednesday', value: 2 },
    { label: 'Thursday', value: 3 },
    { label: 'Friday', value: 4 },
    { label: 'Saturday', value: 5 }
  ];

  private readonly timesChartConfig: any = {
    tooltipFormatter: (params: any[]) => {
      const p = params[0];
      const date = this.moment(p.axisValue, ['ha']).format('hh:00a');
      let tooltip = '<div style="margin-left:3px;"><strong>Time:</strong> ' + date + '</div>';
      tooltip += '<span style="font-size:25px;color:' + p.color + '">\u25CF</span>';
      tooltip += '<strong>Avg. Area Count :</strong> ' + p.value + ' <br/>';
      return tooltip;
    },
    yAxisLabel: '# of Areas Used',
    barWidth: '50%'
  };

  params: { [key: string]: any };

  compareDateRange: DateRange; // second date picker

  compareDates: DatesSelection; // second date picker

  compareDateError: boolean; // second date picker

  enableComparison: boolean; // second date picker

  location: string;

  assets: any;

  selectedBuildings: any[] = [];

  selectedFloors: any[] = [];

  selectedCategories: string[] = [];

  selectedAreaTypes: string[] = [];

  allowedAreaTypes: AreaType[] = [];

  allCategories: AreaCategory[] = [];

  private allBuildings: any[];

  private allFloors: any[];

  private selectedBuildingObj: any;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private response1LoadingSubject = new Subject<boolean>();
  public isResponse1Loading$ = this.response1LoadingSubject.asObservable();

  private response2LoadingSubject = new Subject<boolean>();
  public isResponse2Loading$ = this.response2LoadingSubject.asObservable();

  private isAreasLoadingSubject = new Subject<boolean>();
  public isAreasLoading$ = this.isAreasLoadingSubject.asObservable();

  private popularTimesSubject = new Subject<any>();
  public popularTimes$ = this.popularTimesSubject.asObservable();

  private areaUtilizationSubject = new Subject<AreaUtilizationVM[]>();
  public areaUtilization$ = this.areaUtilizationSubject.asObservable();

  get canSearch(): boolean {
    return !!this.location
      && this.weekdays.length > 0
      && this.selectedFloors.length > 0
      && !(this.dateError || (this.enableComparison && this.compareDateError))
      && !this.timeError;
  }

  // Selected categories
  get categories(): AreaCategory[] {
    return this.allCategories.filter(x => this.selectedCategories.includes(x.AreaCategoryId));
  }

  get weekday(): string {
    return this.selectedDay?.label;
  }

  get weekdayValue(): string {
    return this.selectedDay?.value;
  }

  get tempUnit(): string {
    return this.tempInF ? '°F' : '°C';
  }

  get colorLegends(): RangeParamValue[] {
    return this.system.performanceColorLegends;
  }

  constructor(injector: Injector, private system: SystemService) {
    super(injector);
    this.storage.getUser().then(res => {
      if (res) {
        this.tempInF = res.unitOfTempInF == 1;
      }
    });
  }

  onLocationChanged(): void {
    if (this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter(
        (val: any) => val.locationId == this.location
      );
      this.selectedBuildings = this.assets.buildings.map((x: any) => x.buildingId);
    }
  }

  onBuildingsChanged(): void {
    if (this.selectedBuildings && this.assets?.buildings) {
      this.selectedBuildingObj = this.assets.buildings.find((x: any) => x.buildingId === this.selectedBuildings[0]);
      const floors = this.allFloors.filter((x: any) => this.selectedBuildings.includes(x.buildingId));
      this.selectedFloors = floors.map((x: any) => x.floorId);
      this.assets.floors = floors;
    }
  }

  onFloorsChanged(): void {
    if (!this.selectedFloors.length) {
      this.allCategories = [];
      this.selectedCategories = [];
      this.allowedAreaTypes = [];
      this.selectedAreaTypes = [];
      return;
    }
    this.loadAreaCategories();
  }

  onCategoriesChanged(): void {
    if (this.selectedCategories) {
      const areaTypes: AreaType[] = [];
      const areaCategories = this.allCategories.filter(x => this.selectedCategories.includes(x.AreaCategoryId));
      areaCategories.forEach((x: AreaCategory) => {
        const array = (x.areaTypes || []).map((a: AreaTypeInner) => {
          return { AreaTypeId: a.id, AreaTypeName: a.name };
        });
        areaTypes.push(...array);
      });
      this.allowedAreaTypes = areaTypes;
      this.selectedAreaTypes = this.allowedAreaTypes.map((x: any) => x.AreaTypeId);
    }
  }

  onDatesSelect(_event: any): void {
    const start = this.moment(this.dateRange.from);
    const end = this.moment(this.dateRange.to);
    const diff = -(end.diff(start, 'days') + 1);
    const start2 = this.dayjs(start.add(diff, 'days').toString());
    const end2 = this.dayjs(end.add(diff, 'days').toString());
    this.compareDates = { startDate: start2, endDate: end2 };
    this.compareDateRange = { from: start2.toString(), to: end2.toString() };
    this.compareDateError = false;
  }

  onTimesSelect(event: any): void {
    this.startTime = event.startTime;
    this.endTime = event.endTime;
    this.timeError = event.error;
  }

  onWeekdaySelectionError(error: boolean): void {
    this.dateError = error;
  }

  onDatesSelectionError(error: boolean): void {
    this.dateError = error;
  }

  onCompareDatesSelectionError(error: boolean): void {
    this.compareDateError = error;
  }

  loadSensorAssets(): void {
    this.loadingSubject.next(true);
    const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const assets = { locations: [], buildings: [], floors: [] };
          assets.locations = res.data.map((x: any) => {
            return {
              locationId: x.locationId,
              locationName: x.locationName
            };
          });
          assets.buildings = res.data.map((x: any) => {
            return {
              locationId: x.locationId,
              buildingId: x.buildingId,
              buildingName: x.buildingName,
            };
          });
          assets.floors = res.data.map((x: any) => {
            return {
              buildingId: x.buildingId,
              floorId: x.floorId,
              floorName: x.floorName,
            };
          });

          // Filter assets to get unique obj
          assets.locations = assets.locations.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.locations.findIndex(x => {
                return JSON.stringify(x) === _thing;
              })
            );
          });

          assets.buildings = assets.buildings.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.buildings.findIndex(x => {
                return JSON.stringify(x) === _thing;
              })
            );
          });

          assets.floors = assets.floors.filter((thing, index) => {
            const _thing = JSON.stringify(thing);
            return (
              index ===
              assets.floors.findIndex(x => {
                return JSON.stringify(x) === _thing;
              })
            );
          });

          this.allBuildings = assets.buildings;
          this.allFloors = assets.floors;
          if (this.location) {
            assets.buildings = assets.buildings.filter(x => {
              return x.locationId == this.location;
            });
          }

          this.assets = assets;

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
          const storageLocation = this.assets.locations.find((x: any) => x.locationId == loc.locationId);
          if (storageLocation) {
            this.location = storageLocation.locationId;
          }
        }
      }
    });
  }

  private loadAreaCategories(): void {
    this.loadingSubject.next(true);
    let url: string = 'assets/area-categories-v2';
    url = `${url}?include_capacity=1&include_area_type=1&with_line_counter_sensor=2`;
    url = `${url}&floorIds[]=${this.selectedFloors.join('&floorIds[]=')}`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.allCategories = (res?.items || []);
          this.selectedCategories = this.allCategories.map((x: any) => x.AreaCategoryId);
        },
        error: this.errorFn
      }), 'areaCategoriesSub');
  }

  private getCategoryName(id: string): string {
    return this.allCategories?.find(x => x.AreaCategoryId == id)?.categoryName || '';
  }

  private getAreaTypeName(id: string): string {
    return this.allowedAreaTypes?.find(x => x.AreaTypeId == id)?.AreaTypeName || '';
  }

  private toFixed(value: number): number {
    return value ? Number(parseFloat(`${value}`).toFixed(2)) : value;
  }

  private getAvgCapacity(a: AreaCategoryUtilization): number | string {
    if (a.totalUsedCapacity == null || a.areaUsedPerHour == null) {
      return NA;
    }

    if (a.totalUsedCapacity == 0 || a.areaUsedPerHour == 0) {
      return 0;
    }

    const value = a.totalUsedCapacity / Math.round(a.areaUsedPerHour);
    return Math.round(value);
  }

  private getUtilization(a: AreaCategoryUtilization): number | string {
    if (a.usedAreaCount == null || a.totalAreaCount == null) {
      return NA;
    }

    if (a.usedAreaCount == 0 || a.totalAreaCount == 0) {
      return 0;
    }

    const value = (a.usedAreaCount / a.totalAreaCount) * 100;
    return Math.round(value);
  }

  private getAvgOccupancy(a: AreaTypeUtilization): number {
    const value = (Math.round(a.avgPeople) / Math.round(a.avgCapacity)) * 100;
    return Math.round(value);
  }

  private getAreaUtilization(a: AreaTypeUtilization): number {
    const value = (Math.round(a.avgAreaUsed) / a.totalAreaCount) * 100;
    return Math.round(value);
  }

  private convertPercent(value: any): string {
    return (value == NA || !isFinite(value) || isNaN(value)) ? NA : `${value}%`;
  }

  private getColor(value: any): string | undefined {
    if (value == NA) {
      return undefined;
    }
    return this.system.getPerformanceColor(value);
  }

  onSearch(): void {

    delete this.popularTimes;
    delete this.mostUtilizedArea;

    this.utilization = { category: {}, type: { range1: {}, range2: {} } }; // reset

    this.createSkeleton();

    const params: any = {};

    const startDate = this.moment(this.dateRange.from).format('MM-DD-YYYY');
    const endDate = this.moment(this.dateRange.to).format('MM-DD-YYYY');
    params.period1 = `${startDate} - ${endDate}`;

    const startDate2 = this.moment(this.compareDateRange.from).format('MM-DD-YYYY');
    const endDate2 = this.moment(this.compareDateRange.to).format('MM-DD-YYYY');
    params.period2 = `${startDate2} - ${endDate2}`;

    params.enableComparison = this.enableComparison;
    params.startTime = this.startTime;
    params.endTime = this.endTime;
    params.weekdays = this.weekdays.sort((a: any, b: any) => a - b);
    params.floors = this.selectedFloors;
    params.categories = this.selectedCategories.length ? this.selectedCategories : this.allCategories.map(x => x.AreaCategoryId);
    params.areaTypes = this.selectedAreaTypes.length ? this.selectedAreaTypes : this.allowedAreaTypes.map(x => x.AreaTypeId);

    this.params = params;

    this.loadCategoryUtilization('range1');

    if (this.params.enableComparison) {
      this.loadCategoryUtilization('range2');
    }

    this.selectedBuildingObj = this.assets.buildings.filter(
      (x: any) => x.buildingId == this.selectedBuildings[0]
    );

    this.storage.saveReportsWeekdays(params.weekdays);

    this.storage.saveReportsData({
      location: { locationId: this.location },
      building: this.selectedBuildingObj
    });
  }

  private createSkeleton(): void {
    const categoryItems = [];
    const length = this.categories.length;
    for (let i = 0; i < length; i++) {
      const category = this.categories[i];
      const id = category.AreaCategoryId;
      const skeleton = {
        skeleton: true,
        AreaCategoryId: id,
        categoryName: category.categoryName
      }
      categoryItems.push(skeleton);

      const typeItems = [];
      const types = category.areaTypes || [];
      for (let j = 0; j < types.length; j++) {
        const type = types[j];
        const typeSkeleton = {
          skeleton: true,
          AreaCategoryId: id,
          AreaTypeId: type.id,
          areaTypeName: type.name
        }
        typeItems.push(typeSkeleton);
      }
      this.utilization.type.range1[id] = typeItems;
      if (this.enableComparison) {
        this.utilization.type.range2[id] = typeItems;
      }
    }
    this.utilization.category.range1 = categoryItems;
    if (this.enableComparison) {
      this.utilization.category.range2 = categoryItems;
    }
  }

  private buildReportURL(dateRange: DateRange, category?: AreaCategory, type?: AreaType): string {
    const startDate = this.moment(dateRange.from).format('YYYY-MM-DD');
    const endDate = this.moment(dateRange.to).format('YYYY-MM-DD');
    let url: string = 'report-area-category-analysis/v2?';
    url = `${url}startDate=${startDate}&endDate=${endDate}`;
    url = `${url}&startTime=${this.params.startTime}`;
    url = `${url}&endTime=${this.params.endTime}`;
    url = `${url}&wds=${this.params.weekdays}`;
    url = `${url}&fls=${this.params.floors}`;
    if (type) {
      url = `${url}&acs=${type.AreaCategoryId}`;
      url = `${url}&ats=${type.AreaTypeId}&groupBy=AreaId`;
    } else if (category) {
      let areaTypes = (category.areaTypes || []).map(x => x.id);
      if (this.selectedAreaTypes.length) {
        areaTypes = areaTypes.filter(x => this.selectedAreaTypes.includes(x));
      }
      url = `${url}&acs=${category.AreaCategoryId}`;
      url = `${url}&ats=${areaTypes}&groupBy=AreaTypeId`;
    } else {
      url = `${url}&acs=${this.params.categories}`;
    }
    return url;
  }

  private mapCategoryUtilization(data: any[]): AreaCategoryUtilizationVM[] {
    return data.map((x: AreaCategoryUtilization) => {
      const areaUsedPerHour = x.areaUsedPerHour == null ? NA : Math.round(x.areaUsedPerHour);
      const avgPeoplePerHour = x.avgPeoplePerHour == null ? NA : Math.round(x.avgPeoplePerHour);
      const value = this.getUtilization(x);
      return {
        AreaCategoryId: x.AreaCategoryId,
        totalAreaCount: x.totalAreaCount,
        totalCapacity: x.totalCapacity,
        usedAreaCount: x.usedAreaCount,
        totalUsedCapacity: x.totalUsedCapacity,
        areaUsedPerHour: areaUsedPerHour,
        avgPeoplePerHour: avgPeoplePerHour,
        categoryName: this.getCategoryName(x.AreaCategoryId),
        avgCapacity: this.getAvgCapacity(x),
        utilization: this.convertPercent(value),
        performanceColor: this.getColor(value)
      }
    }).sort((a, b) => (a.categoryName || '').localeCompare(b.categoryName));
  }

  private mapAreaTypeUtilization(data: any[], cid: string): AreaTypeUtilizationVM[] {
    return data.map((x: AreaTypeUtilization) => {
      const areaUtilization = this.getAreaUtilization(x);
      const avgOccupancy = this.getAvgOccupancy(x);
      const avgUtilization = Math.round(x.avgUtilization);
      return {
        AreaTypeId: x.AreaTypeId,
        totalAreaCount: x.totalAreaCount,
        totalCapacity: x.totalCapacity,
        avgAreaUsed: Math.round(x.avgAreaUsed),
        peakAreaUsed: x.peakAreaUsed,
        avgPeople: Math.round(x.avgPeople),
        avgCapacity: Math.round(x.avgCapacity),
        avgUtilization: avgUtilization,
        singleOccHour: x.singleOccHour,
        totalOccHour: x.totalOccHour,
        areaTypeName: this.getAreaTypeName(x.AreaTypeId),
        avgOccupancy: this.convertPercent(avgOccupancy),
        areaUtilization: areaUtilization,
        occupancyColor: this.getColor(avgOccupancy),
        areaUsageColor: this.getColor(areaUtilization),
        timeUsageColor: this.getColor(avgUtilization),
        AreaCategoryId: cid
      }
    }).sort((a, b) => b.areaUtilization - a.areaUtilization);
  }

  private loadCategoryUtilization(key: string): void {
    const compare = key == 'range2';
    const dateRange = compare ? this.compareDateRange : this.dateRange;
    const sub = compare ? this.response2LoadingSubject : this.response1LoadingSubject;
    sub.next(true);
    const url: string = this.buildReportURL(dateRange);
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => sub.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data: any[] = res?.data || [];
          this.utilization.category[key] = this.mapCategoryUtilization(data);
        },
        error: this.errorFn
      }), `utilizationSub-${key}`);
  }

  loadAreaTypes(category: AreaCategory): void {
    this.loadAreaTypeUtilization(category, 'range1');
    if (this.params.enableComparison) {
      this.loadAreaTypeUtilization(category, 'range2');
    }
  }

  private loadAreaTypeUtilization(category: AreaCategory, key: string): void {
    const cid = category.AreaCategoryId;
    const dateRange = key == 'range2' ? this.compareDateRange : this.dateRange;
    this.loadingSubject.next(true);
    const url: string = this.buildReportURL(dateRange, category);
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items = (res?.data || []).filter((x: any) => x.avgAreaUsed != null);
          const data = this.mapAreaTypeUtilization(items, cid);
          const temp: AreaTypeUtilizationVM[] = this.utilization.type[key][cid];
          if (data.length < temp?.length) {
            const ids = data.map(x => x.AreaTypeId);
            const boxes = temp.filter(x => !ids.includes(x.AreaTypeId));
            data.push(...boxes);
          }
          data.forEach(x => x.loaded = true);
          this.utilization.type[key][cid] = data;
        },
        error: this.errorFn
      }), `areaTypesSub-${key}-${cid}`);
  }

  loadAreaAnalysisData(type: AreaType): void {
    delete this.mostUtilizedArea;
    if (!this.popularTimes) {
      const skeleton = [{}, {}, {}, {}, {}] as any[]; // skeleton view
      this.areaUtilizationSubject.next(skeleton);
    }
    this.isAreasLoadingSubject.next(true);
    const url: string = this.buildReportURL(this.dateRange, null, type);
    this.addSubscription(this.api
      .get(url)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.areaUtilizationSubject.next([]);
          return throwError(() => error);
        }),
        finalize(() => this.isAreasLoadingSubject.next(false))
      )
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed || !res?.data) {
            return;
          }
          this.popularTimes = res.data.popularTimes;
          this.emitPopularTimes();
          this.emitAreaUtilization(res);
        },
        error: this.errorFn
      }), 'areaAnalysisDataSub');
  }

  private emitPopularTimes(): void {
    if (!this.popularTimes) {
      return;
    }
    const day = `weekday-${this.weekdayValue}`;
    const dayData = this.popularTimes[day] || {};
    const items: any[] = Object.entries(dayData);
    const times = { categories: [], values: [] };
    const size = items.length;
    for (let i = 0; i < size; i++) {
      const x = items[i];
      const hour = this.moment(addZeroBeforeNumber(x[0]), ['HH']).format('ha');
      let value = x ? x[1]?.avgAreaCount : 0;
      value = value ? Math.round(value) : 0;
      times.categories.push(hour);
      times.values.push(value);
    }
    const popularTimes = { ...times, ...this.timesChartConfig };
    this.popularTimesSubject.next(popularTimes);
  }

  private emitAreaUtilization(res: any): void {
    const items: AreaUtilization[] = res.data.mostUtilizedArea || [];
    const areaUtilization = items.map((x: AreaUtilization, i: number) => {
      const amenities = x.amenities?.length ? x.amenities.join(', ') : '';
      const avgOccupancy = Math.round(x.avgOccupancy);
      const avgTemp = this.tempInF ? celsiusToFahrenheit(x.avgTemp) : Math.round(x.avgTemp);
      return {
        position: i + 1,
        AreaId: x.AreaId,
        areaName: x.areaName,
        amenities: amenities,
        capacity: x.capacity,
        avgPeople: Math.round(x.avgPeople),
        peakPeople: x.peakPeople,
        avgOccupancy: avgOccupancy,
        performanceColor: this.getColor(avgOccupancy),
        avgHrsUsed: this.toFixed(x.avgHrsUsed),
        hrsWith1Occupant: x.hrsWithSingleOccupant,
        totalHrsUsed: this.toFixed(x.totalHrsUsed),
        avgTemp: avgTemp
      }
    });
    this.mostUtilizedArea = areaUtilization[0];
    this.areaUtilizationSubject.next(areaUtilization);
  }

  hasDataForDay(day: Weekday): boolean {
    const key = `weekday-${day.value}`;
    return this.popularTimes && !!this.popularTimes[key];
  }

  // Set initial day selection
  selectPopularDay(): void {
    const day = this.moment().format('dddd');
    const found = this.days.find(x => x.label == day);
    this.selectedDay = found || this.days[2];
  }

  isDaySelected(day: Weekday): boolean {
    return day.value == this.selectedDay?.value;
  }

  onDaySelection(day: Weekday): void {
    if (this.isDaySelected(day)) {
      return;
    }
    this.selectedDay = day;
    this.emitPopularTimes();
  }

  onPreviousDay(): void {
    const days = this.days;
    const length = days.length;
    if (!length) {
      return;
    }
    const current = days.indexOf(this.selectedDay);
    const prev = current == 0 ? length - 1 : current - 1;
    this.selectedDay = days[prev];
    this.emitPopularTimes();
  }

  onNextDay(): void {
    const days = this.days;
    const length = days.length;
    if (!length) {
      return;
    }
    const current = days.indexOf(this.selectedDay);
    const next = current == length - 1 ? 0 : current + 1;
    this.selectedDay = days[next];
    this.emitPopularTimes();
  }

}
