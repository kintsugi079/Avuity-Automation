import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ValidationErrors } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ResizeSensor } from 'css-element-queries';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { exists, Validators } from '../../../../../utils/forms';
import { boolToNumberStr, focusElement } from '../../../../../utils/utils';
import { AreaDetailBll } from '../area-detail.bll';
import { AreaBll } from '../area.bll';
import { Amenity, AreaDetailVM, AreaVM, LayerGeom, MotionZone } from '../areas.model';

interface DialogData {
  area: AreaDetailVM;
  flow: 'readonly' | 'edit' | 'create';
  readonly layer?: LayerGeom;
  readonly bll?: AreaBll;
  readonly areas?: AreaVM[];
  readonly explicit?: boolean;
}

@Component({
  standalone: false,
  selector: 'app-area-dialog',
  templateUrl: './area-dialog.component.html',
  styleUrls: ['./area-dialog.component.scss'],
  providers: [AreaDetailBll, AreaBll]
})
export class AreaDialogComponent extends Base implements OnInit {

  isLoading: boolean;

  busy: boolean;

  form: FormGroup;

  private initialValues: any;

  private contentSize: number;

  private sensor: ResizeSensor;

  get area(): AreaDetailVM {
    return this.data.area;
  }

  get layer(): LayerGeom | undefined {
    return this.data.layer;
  }

  get bll(): AreaBll {
    return this.data.bll || this._bll;
  }

  get motionZone(): MotionZone {
    return {
      MotionZoneId: this.area.motionZoneId,
      motionZoneName: this.area.motionZoneName
    };
  }

  get flow(): string {
    return this.data.flow;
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

  get areas(): any[] {
    return this.data.areas;
  }

  get title(): string {
    const txt = 'Area';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.area.name}`;
  }

  get isOperationRunning(): boolean {
    return this.busy || this.isLoading;
  }

  get canReset(): boolean {
    return this.dirty;
  }

  get canSave(): boolean {
    const canSave = !this.isOperationRunning && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    return this.form.valid;
  }

  get dirty(): boolean {
    return this.form.dirty;
  }

  // Selected amenity names
  get amenities(): string[] {
    let array: string[] = [];
    const selection = this.get('amenities');
    if (selection?.length && this.bll.amenities?.length) {
      array = this.bll.amenities
        .filter(x => selection.includes(x.AmenityId))
        .map(x => x.Name);
    }
    return array;
  }

  get associatedSensor(): string | undefined {
    return this.area?.id && this.bll.associatedSensors?.find(x => x.AreaId == this.area.id)?.SensorId || undefined;
  }

  get isSmallScreen(): boolean {
    return this.contentSize < 437;
  }

  constructor(
    private dialogRef: MatDialogRef<AreaDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    private detailBll: AreaDetailBll,
    private _bll: AreaBll,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    const content = document.getElementById('content');
    this.sensor = new ResizeSensor(content, () => {
      this.contentSize = content.clientWidth;
    });
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.createForm();
    this.loadLists();
    if (this.isCreationFlow) {
      return;
    }
    this.detailBll.loadAreaDetail(this.area.id);
    this.addSubscription(this.detailBll.area$.subscribe((a: AreaDetailVM) => {
      this.data.area = a;
      this.updateDetail(a);
      this.bll.updateMotionZones(this.motionZone);
    }));
  }

  protected onDestroy(): void {
    if (this.sensor) {
      this.sensor.detach();
    }
    super.onDestroy();
  }

  private loadLists(): void {
    const area = this.area.id;
    const building = this.area.buildingId;
    const floor = this.area.floorId;
    this.bll.init({ area, building, floor, motionZone: this.motionZone });
  }

  private getAmenityIds(amenities: Amenity[]): string[] {
    return amenities?.length ? amenities.map(x => x.AmenityId) : [];
  }

  private storeValues(pristine: boolean = true): void {
    this.initialValues = this.form.value;
    if (pristine) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      if (control.disabled) {
        this.initialValues[x] = control.value;
      }
    });
  }

  private updateDetail(area: AreaDetailVM): void {
    if (!this.form) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      let value = area[x];
      value = x == 'amenities' ? this.getAmenityIds(value) : value;
      control.setValue(value);
    });
    this.storeValues(false);
  }

  private createForm(): void {
    const a = this.area;
    const nameValidators = [Validators.required];
    if (this.areas?.length) {
      const fn = Validators.duplicate(x => a.name != x && exists(this.areas, x));
      nameValidators.push(fn);
    }
    this.form = this.formBuilder.group({
      name: [a.name, nameValidators],
      areaTypeId: [a.areaTypeId, Validators.required],
      buildingId: [a.buildingId, Validators.required],
      floorId: [a.floorId, Validators.required],
      capacity: [a.capacity, Validators.required],
      o365Name: [a.o365Name],
      neighborhoodId: [a.neighborhoodId],
      areaGroupId: [a.areaGroupId],
      departmentId: [a.departmentId],
      description: [a.description],
      motionZoneId: [a.motionZoneId],
      useInternal: [a.useInternal],
      bookingStandardId: [a.bookingStandardId],
      visible: [a.visible],
      bookable: [a.bookable],
      trafficArea: [a.trafficArea],
      private: [a.private],
      amenities: [],
      spaceId: [a.spaceId]
    });

    this.form.addValidators(this.validateO365Name.bind(this));

    this.storeValues();

    if (this.isViewOnly) {
      this.form.disable({ emitEvent: false });
    } else {
      const building = this.getControl('buildingId');
      const floor = this.getControl('floorId');
      const bookable = this.getControl('bookable');
      const useInternal = this.getControl('useInternal');
      const o365Name = this.getControl('o365Name');
      if (this.isCreationFlow) {
        this.addSubscription(building.valueChanges.subscribe((building: string) => {
          this.bll.onBuildingSelected({ building });
        }));
        this.addSubscription(floor.valueChanges.subscribe((floor: string) => {
          this.bll.onFloorSelected({ floor, motionZone: this.motionZone });
        }));
      }

      this.addSubscription(bookable.valueChanges.subscribe(bookable => {
        if (bookable && !this.get('useInternal')) {
          o365Name.setValidators([Validators.required]);
        } else {
          o365Name.clearValidators();
        }
        o365Name.updateValueAndValidity();
      }));

      this.addSubscription(useInternal.valueChanges.subscribe(useInternal => {
        if (useInternal) {
          o365Name.clearValidators();
        } else if (this.get('bookable')) {
          o365Name.setValidators([Validators.required]);
        }
        o365Name.updateValueAndValidity();
      }));
    }
  }

  areaTypeTxt(): string | undefined {
    if (!this.area.areaTypeId) {
      return undefined;
    }
    return `${this.area.areaTypeId} - ${this.area.areaType}`;
  }

  departmentTxt(): string | undefined {
    if (!this.area.departmentId) {
      return undefined;
    }
    return `${this.area.departmentId} - ${this.area.department}`;
  }

  motionZoneTxt(): string | undefined {
    if (!this.area.motionZoneId) {
      return undefined;
    }
    return `${this.area.motionZoneId} - ${this.area.motionZoneName}`;
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  get(key: string): any {
    return this.getControl(key).value;
  }

  hasError(key: string, validation: string): boolean {
    return this.getControl(key).hasError(validation);
  }

  isValidEmail(email: string): boolean {
    const emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return emailPattern.test(email);
  }

  validateO365Name(formGroup: FormGroup): ValidationErrors | null {
    const controls = formGroup.controls;
    const isBookable = controls['bookable'].value;
    const useInternal = controls['useInternal'].value;
    const o365Name = controls['o365Name'].value;
    if (isBookable && !useInternal) {
      const valid = this.isValidEmail(o365Name);
      return valid ? null : { 'invalidEmail': { value: o365Name } };
    } else {
      return null;
    }
  }

  cancel(): void {
    this.dialogRef.close();
  }

  // data is area + layer
  close(data: any): void {
    this.dialogRef.close(data);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    this.form.enable({ emitEvent: false });
    focusElement('focusField');
  }

  onReset(): void {
    this.form.reset(this.initialValues);
  }

  onSave(): void {
    this.busy = true;
    const areaName = this.get('name');
    let url = 'area/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'area/update';
      formData.append('AreaId', this.area.id);
    } else if (this.layer) {
      this.layer.layerName = areaName;
      formData.append('Layer', JSON.stringify(this.layer));
    }

    formData.append('AreaTypeId', this.get('areaTypeId'));
    formData.append('BuildingId', this.get('buildingId'));
    formData.append('FloorId', this.get('floorId'));
    formData.append('areaName', areaName);
    formData.append('capacity', this.get('capacity'));
    formData.append('o365_name', this.get('o365Name') || '');
    formData.append('use_internal', boolToNumberStr(this.get('useInternal')));
    formData.append('neighborhoodId', this.get('neighborhoodId') || '');
    formData.append('group_id', this.get('areaGroupId') || '');
    formData.append('DepartmentId', this.get('departmentId') || '');
    formData.append('areaDesc', this.get('description') || '');
    formData.append('MotionZoneId', this.get('motionZoneId') || '');
    formData.append('booking_standard_id', this.get('bookingStandardId') || '');
    formData.append('isTrafficArea', boolToNumberStr(this.get('trafficArea')));
    formData.append('isPrivate', boolToNumberStr(this.get('private')));
    formData.append('isVisible', boolToNumberStr(this.get('visible')));
    formData.append('isBookable', boolToNumberStr(this.get('bookable')));
    formData.append('amenities', this.get('amenities') || '');
    formData.append('areaSpaceId', this.get('spaceId') || '');

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: (res: any) => {
          const message: string = this.isEditFlow
            ? `Area "${areaName}" updated`
            : `Area "${areaName}" created`;
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          const data = this.getResult(res);
          this.close(data);
        },
        error: this.bll.errorFn
      }), 'saveAreaSub');
  }

  private getResult(res: any): any {
    let area: any;
    if (this.isEditFlow) {
      area = this.data.explicit ? res.item : this.detailBll.mapArea(res);
    } else {
      area = res.items.area;
    }
    area.areaTypeName = this.getAreaType(area.AreaTypeId);
    area.motionZoneName = this.getMotionZone(area.MotionZoneId);
    const layer: any = this.isEditFlow ? null : res.items.layer;
    return layer ? Object.assign({}, area, layer) : area;
  }

  private getAreaType(id: string): string {
    return this.bll.areaTypes?.find(x => x.AreaTypeId == id)?.areaTypeName || ''
  }

  private getMotionZone(id: string): string {
    return this.bll.motionZones?.find(x => x.MotionZoneId == id)?.motionZoneName || ''
  }


}
