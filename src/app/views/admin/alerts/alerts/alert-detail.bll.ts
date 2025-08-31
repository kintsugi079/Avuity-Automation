import { Injectable, Injector } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { isEqual } from 'lodash';
import { Subject, finalize, take } from 'rxjs';
import { DatesSelection } from '../../../../commons/dates';
import { copy } from '../../../../utils/copy';
import { BaseAlertBll } from '../base.alert';
import { AlertDetail } from './alerts.model';

@Injectable()
export class AlertDetailBll extends BaseAlertBll {

  assets: any;

  location: string; // selection

  buildings: any[] = []; // selection

  floors: any[] = []; // selection

  areaCategory: any; // selection

  areaTypes: any[] = []; // selection

  areas: any[] = []; // selection

  alertType: number = 1; // default value 1

  private allBuildings: any[];

  private allFloors: any[];

  private allAreaTypes: any[];

  private allAreas: any[];

  private alert: AlertDetail;

  private form: FormGroup;

  private flow: string

  private reset: boolean;

  readonly alertTypes: any[] = [
    { name: 'Total Occupancy', value: 1 },
    { name: 'Line Counter', value: 2 },
    { name: 'When Unoccupied for', value: 3 }
  ];

  private readonly _expLabels: { [key: string]: string } = {
    '1': 'Minimum Total Occupancy',
    '2': 'Minimum Traffic Count',
    '3': 'Minimum Time Duration of Unoccupied State',
  };

  private readonly _expLabels2: { [key: string]: string } = {
    '2': 'Minimum Traffic Count of Subsequent Alerts',
  };

  private readonly _expSpecifiers: { [key: string]: any[] } = {
    '1': [
      {
        label: 'Number of People',
        value: 'people'
      },
      {
        label: 'Percentage of Maximum Capacity',
        value: 'capacity'
      }
    ],
    '2': [
      {
        label: 'Number of People',
        value: 'people'
      }
    ],
    '3': [
      {
        label: 'Hour',
        value: 'hour'
      },
      {
        label: 'Minutes',
        value: 'minutes'
      }
    ]
  };

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private alertSubject = new Subject<AlertDetail>();
  public alert$ = this.alertSubject.asObservable();

  private loadingQuestionsSubject = new Subject<boolean>();
  public isLoadingQuestions$ = this.loadingQuestionsSubject.asObservable();

  private updateFieldSubject = new Subject<string>();
  public updateField$ = this.updateFieldSubject.asObservable();

  get expLabel(): string {
    return this.alertType ? this._expLabels[this.alertType] : '';
  }

  get expLabel2(): string {
    return this.alertType ? this._expLabels2[this.alertType] : '';
  }

  get expUnits(): any[] {
    return this.alertType ? this._expSpecifiers[this.alertType] : [];
  }

  get alertId(): number {
    return this.alert?.alertId;
  }

  get isViewOnly(): boolean {
    return !this.isEditFlow && !this.isCreationFlow;
  }

  get isEditFlow(): boolean {
    return this.flow == 'edit';
  }

  get isCreationFlow(): boolean {
    return this.flow == 'create';
  }

  get valid(): boolean {
    return !this.dateError && !this.timeError && !!this.areas?.length;
  }

  get dirty(): boolean {
    return this.dateChanged || this.timeChanged;
  }

  constructor(injector: Injector) {
    super(injector);
  }

  private updateDetail(a: AlertDetail): void {
    const key = this.isViewOnly ? 'name' : 'id';
    this.location = a.LocationId;
    this.buildings = (a.buildings || []).map(x => x[key]);
    this.floors = (a.floors || []).map(x => x[key]);
    this.areaCategory = a.areaCategoryId;
    this.areaTypes = (a.areaTypes || []).map(x => x[key]);
    this.areas = (a.areas || []).map(x => x[key]);
    this.alertType = a.alertTypeId;
  }

  onLocationChanged(value: any): void {
    this.location = value;
    if (this.allBuildings) {
      this.assets.buildings = this.allBuildings.filter(
        (x: any) => x.locationId == this.location
      );
      if (this.form.pristine) {
        return;
      }
      const ids: string[] = this.isCreationFlow ? this.assets.buildings.map((x: any) => x.buildingId) : [];
      this.getControl('buildings').setValue(ids);
    }
  }

  onBuildingsChanged(value: any[]): void {
    this.buildings = value;
    if (this.allFloors) {
      this.assets.floors = this.allFloors.filter(
        (x: any) => value.includes(x.buildingId)
      );
      const ids: string[] = this.assets.floors.map((x: any) => x.floorId);
      if (this.isCreationFlow && this.assets.buildings?.length == value.length) {
        this.getControl('floors').setValue(ids);
        return;
      }
      const floors = this.floors.filter(x => ids.includes(x));
      if (!isEqual(floors, this.floors)) {
        this.getControl('floors').setValue(floors);
      }
    }
  }

  onFloorsChanged(value: any[]): void {
    this.floors = value;
    if (!value?.length) {
      this.resetAreaFields();
      return;
    }
    this.loadAreaAssets();
  }

  onAreaCategoryChanged(value: any): void {
    this.areaCategory = value;
    if (this.allAreaTypes) {
      this.assets.areaTypes = value ? this.allAreaTypes.filter(
        (x: any) => x.AreaCategoryId == value
      ) : this.allAreaTypes;
      const ids = this.assets.areaTypes.map((x: any) => x.AreaTypeId);
      const areaTypes = this.areaTypes.filter(x => ids.includes(x));
      if (!isEqual(areaTypes, this.areaTypes)) {
        this.getControl('areaTypes').setValue(areaTypes);
      } else if (this.allAreas) {
        this.assets.areas = value ? this.allAreas.filter(
          (x: any) => x.AreaCategoryId == value
        ) : this.allAreas;
      }
    }
  }

  onAreaTypesChanged(value: any[]): void {
    this.areaTypes = value;
    if (this.allAreas) {
      this.assets.areas = value?.length ? this.allAreas.filter(
        (x: any) => value.includes(x.AreaTypeId)
      ) : this.allAreas;
      if (!value?.length) {
        this.areas = [];
        const opts = { emitEvent: false };
        this.getControl('areas').reset(this.areas, opts);
        return;
      }
      const ids = this.assets.areas.map((x: any) => x.AreaId);
      const areas = this.areas.filter(x => ids.includes(x));
      if (!isEqual(areas, this.areas)) {
        this.getControl('areas').setValue(areas);
      }
    }
  }

  onAreasChanged(value: any): void {
    this.areas = value as any[];
  }

  onAlertTypeChanged(value: number): void {
    const resetFields = this.alertType == 2 || value == 2;
    this.alertType = value;
    const specifier = value == 3 ? 'hour' : 'people';
    this.getControl('alertValue').setValue('');
    this.getControl('alertValue2').setValue('');
    this.getControl('alertSpecifier').setValue(specifier);
    if (this.form.pristine || this.reset) {
      return;
    }
    if (resetFields) {
      this.resetAreaFields();
    }
    this.loadAreaAssets();
  }

  onDatesSelect(event: DatesSelection): void {
    this.dateChanged = !!event.startDate;
  }

  onTimesSelect(event: any): void {
    this.timeChanged = true;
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

  setAlert(alert: AlertDetail): void {
    this.alert = alert;
  }

  setAssets(assets: any): void {
    this.assets = copy(assets);
    this.allBuildings = assets.buildings;
    this.allFloors = assets.floors;
  }

  setFlow(flow: string): void {
    this.flow = flow;
  }

  setForm(form: FormGroup): void {
    this.form = form;
  }

  setReset(reset: boolean): void {
    this.reset = reset;
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  getAlertCondition(alert: AlertDetail): string {
    const v1 = alert.alertValue;
    const v2 = alert.alertValue2;
    const s = alert.alertSpecifier || '';
    const id = alert.alertTypeId;
    switch (id) {
      case 1:
        const unit = s == 'capacity' ? `% ${s}` : ` ${s}`;
        return `When Total Occupancy > ${v1 || '?'}${unit}`;
      case 2:
        // Ignore alert specifier
        let condition = `When Traffic Count > ${v1 || '?'}`;
        if (v2) {
          condition += `; Subsequent Alerts When Traffic Count > ${v2}`
        }
        return condition;
      case 3:
        return `When Unoccupied for > ${v1 || '?'} ${s}`;
      default:
        return '';
    }
  }

  private resetAreaFields(): void {
    this.areaCategory = null;
    this.areaTypes = [];
    this.areas = [];
    const opts = { emitEvent: false };
    this.getControl('areaCategoryId').reset(this.areaCategory, opts);
    this.getControl('areaTypes').reset(this.areaTypes, opts);
    this.getControl('areas').reset(this.areas, opts);
  }

  private getBuildings(buildings: any[]): any[] {
    return (buildings || []).map((x: any) => {
      return { id: x.BuildingId, name: x.buildingName };
    }).sort((a, b) => (a.name || '').localeCompare(b.name));
  }

  private getFloors(floors: any[]): any[] {
    return (floors || []).map((x: any) => {
      return { id: x.FloorId, name: x.floorName };
    });
  }

  private getAreaTypes(areaTypes: any[]): any[] {
    return (areaTypes || []).map((x: any) => {
      return { id: x.AreaTypeId, name: x.areaTypeName };
    }).sort((a, b) => (a.name || '').localeCompare(b.name));
  }

  private getAreas(areas: any[]): any[] {
    return (areas || []).map((x: any) => {
      return { id: x.AreaId, name: x.areaName };
    }).sort((a, b) => (a.name || '').localeCompare(b.name));
  }

  loadAlertDetail(): void {
    this.loadingSubject.next(true);
    const url: string = `alert?AlertId=${this.alertId}`
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items: any[] = res?.items || [];
            const alerts = items.map((x: any) => {
              return {
                alertId: x.alertId,
                alertName: x.alertName,
                startTime: x.startTime,
                endTime: x.endTime,
                startDate: x.startDate,
                endDate: x.endDate,
                startDateVM: this.moment(x.startDate).format('MM-DD-YYYY'),
                endDateVM: this.moment(x.endDate).format('MM-DD-YYYY'),
                weekDays: x.weekDays,
                LocationId: x.LocationId,
                locationName: x.locationName,
                areaCategoryId: x.areaCategoryId,
                areaCategoryName: x.areaCategoryName,
                buildings: this.getBuildings(x.buildings),
                floors: this.getFloors(x.floors),
                areaTypes: this.getAreaTypes(x.areaTypes),
                areas: this.getAreas(x.areas),
                alertTypeId: x.alertTypeId,
                alertValue: x.alertValue,
                alertValue2: x.alertValue2,
                alertSpecifier: x.alertSpecifier,
                emails: x.emails,
                phoneNumbers: x.phoneNumbers,
                neighborhoodId: x.neighborhoodId
              }
            });
            const alert = alerts[0];
            this.alert = alert;
            this.updateDetail(alert);
            this.alertSubject.next(alert);
          },
          error: this.errorFn
        }), 'alertDetailSub');
  }

  private loadAreaAssets(): void {
    if (!this.floors?.length || !this.alertType) {
      return;
    }
    this.loadingSubject.next(true);
    const url: string = `alert/area-assets?floors=${this.floors}&alertTypeId=${this.alertType}`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }

          const items: any = res?.items || {};

          this.assets.areaCategories = (items.areaCategories || []).sort(
            (a: any, b: any) => (a.areaCategoryName || '').localeCompare(b.areaCategoryName)
          );

          this.assets.areaTypes = (items.areaTypes || []).sort(
            (a: any, b: any) => (a.areaTypeName || '').localeCompare(b.areaTypeName)
          );

          this.assets.areas = (items.areas || []).sort(
            (a: any, b: any) => (a.areaName || '').localeCompare(b.areaName)
          );

          this.allAreaTypes = this.assets.areaTypes;
          this.allAreas = this.assets.areas;

          const category = this.areaCategory && !!this.assets.areaCategories.find(
            (x: any) => x.AreaCategoryId == this.areaCategory
          ) ? this.areaCategory : null;

          this.assets.areaTypes = category ? this.allAreaTypes.filter(
            (x: any) => x.AreaCategoryId == category
          ) : this.allAreaTypes;

          this.assets.areas = this.areaTypes.length ? this.allAreas.filter(
            (x: any) => this.areaTypes.includes(x.AreaTypeId)
          ) : category ? this.allAreas.filter(
            (x: any) => x.AreaCategoryId == category
          ) : this.allAreas;

          const areaTypeIds = this.assets.areaTypes.map((x: any) => x.AreaTypeId);
          const areaTypes = this.areaTypes.filter(x => areaTypeIds.includes(x));

          const areaIds = this.assets.areas.map((x: any) => x.AreaId);
          const areas = this.areas.filter(x => areaIds.includes(x));

          this.areaCategory = category;
          this.areaTypes = areaTypes;
          this.areas = areas;

          const opts = { emitEvent: false };
          this.getControl('areaCategoryId').setValue(this.areaCategory, opts);
          this.getControl('areaTypes').setValue(this.areaTypes, opts);
          this.getControl('areas').setValue(this.areas, opts);
        },
        error: this.errorFn
      }), 'areaAssetsSub');
  }

}
