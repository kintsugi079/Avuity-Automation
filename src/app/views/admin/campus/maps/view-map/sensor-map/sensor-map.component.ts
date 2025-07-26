import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Base } from '../../../../../../commons/base';
import { evaluate } from '../../../../../../utils/utils';
import { MapBll } from '../map.bll';
import {
  Area,
  FloorData,
  Gateway,
  Layer,
  LayerContext,
  LayerData,
  Sensor
} from '../map.model';
import { SensorMapBll } from './sensor-map.bll';

interface DialogData {
  readonly layer: LayerData;
  readonly base: LayerData;
  readonly bll: MapBll;
  readonly flow: 'edit' | 'create';
  ctx: LayerContext;
}

@Component({
  standalone: false,
  selector: 'sensor-map',
  templateUrl: './sensor-map.component.html',
  styleUrls: ['./sensor-map.component.scss'],
  providers: [SensorMapBll]
})
export class SensorMapComponent extends Base implements OnInit {

  isLoading: boolean;

  isViewOnly: boolean;

  private forms: { [key: string]: FormGroup } = {};

  private initialValues: any;

  get layer(): LayerData {
    return this.data.layer;
  }

  get base(): LayerData | undefined {
    return this.data.base;
  }

  get flow(): string {
    return this.data.flow;
  }

  get mapBll(): MapBll {
    return this.data.bll;
  }

  get floorId(): string {
    return this.mapBll.floorId;
  }

  get isCreationFlow(): boolean {
    return this.flow == 'create';
  }

  get isEditFlow(): boolean {
    return this.flow == 'edit';
  }

  get canManageSensor(): boolean {
    return this.mapBll.canManageSensor;
  }

  get canManageGateway(): boolean {
    return this.mapBll.canManageGateway;
  }

  get selectedIndex(): number {
    return (!this.canManageSensor && this.canManageGateway) ? 1 : 0;
  }

  get defaultCtx(): LayerContext {
    if (!this.isCreationFlow) {
      return LayerContext.Sensor;
    }
    return this.getContext(this.selectedIndex);
  }

  get ctx(): LayerContext {
    return this.data.ctx || this.defaultCtx;
  }

  get isGateway(): boolean {
    return this.ctx == LayerContext.Gateway;
  }

  get context(): LayerContext {
    return this.isGateway ? this.ctx : LayerContext.Sensor;
  }

  get form(): FormGroup {
    return this.forms[this.context];
  }

  get canAccess(): boolean {
    return this.isGateway ? this.canManageGateway : this.canManageSensor;
  }

  get canReset(): boolean {
    return this.dirty;
  }

  get canSave(): boolean {
    if (this.isViewOnly) {
      return false;
    }
    const canSave = !this.isOperationRunning && this.valid;
    if (this.isEditFlow && this.isGateway) {
      return canSave && this.dirty;
    }
    return canSave;
  }

  get isOperationRunning(): boolean {
    return this.isLoading;
  }

  get valid(): boolean {
    return this.form.valid;
  }

  get dirty(): boolean {
    return this.form.dirty;
  }

  get floorData(): FloorData {
    return this.bll.floorData;
  }

  get areas(): Area[] {
    return this.floorData.areas;
  }

  get sensors(): Sensor[] {
    return this.floorData.sensors;
  }

  get gateways(): Gateway[] {
    return this.floorData.gateways;
  }

  get areaId(): string {
    return this.layer.sensorAreaId || this.layer.AreaId;
  }

  get areaName(): string {
    const name = this.getAreaName(this.areaId)
    return evaluate(name);
  }

  constructor(private dialogRef: MatDialogRef<SensorMapComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    private bll: SensorMapBll
  ) {
    super();
    this.isViewOnly = !this.canAccess || this.flow == 'readonly';
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.createForm();
  }

  onTabChanged(event: any): void {
    const index = event.index;
    this.data.ctx = this.getContext(index);
    this.createForm();
  }

  private getContext(index: number): LayerContext {
    return index == 1 ? LayerContext.Gateway : LayerContext.Sensor
  }

  private createForm(): void {
    const ctx = this.context;
    this.bll.loadFloorData(this.floorId, ctx, this.layer);
    const layer = this.layer;
    let form: FormGroup;
    if (this.isGateway) {
      form = this.formBuilder.group({
        GatewayId: [layer.GatewayId, Validators.required]
      })
    } else {
      const areaId = this.base?.AreaId || this.areaId;
      form = this.formBuilder.group({
        SensorId: [layer.SensorId],
        AreaId: [areaId]
      });
    }
    this.forms[ctx] = form;
    this.storeValues();
    if (this.isViewOnly) {
      this.form.disable({ emitEvent: false });
    }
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

  private getFormData(): any {
    return this.isGateway ?
      {
        GatewayId: this.get('GatewayId')
      }
      :
      {
        AreaId: this.get('AreaId'),
        SensorId: this.get('SensorId')
      };
  }

  getAreaName(id: string): string | undefined {
    return this.areas?.find(x => x.AreaId == id)?.areaName;
  }

  getControl(key: string): FormControl {
    return this.form.controls[key] as FormControl;
  }

  get(key: string): any {
    return this.getControl(key).value;
  }

  showHint(key: string): boolean {
    return !this.get(key);
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(layer: Layer): void {
    this.dialogRef.close(layer);
  }

  onReset(): void {
    this.form.reset(this.initialValues);
  }

  onSave(): void {
    this.isLoading = true;
    const formData = this.getFormData();
    const layer: LayerData = Object.assign({}, this.layer, formData);
    const onResult = (result: Layer) => this.close(result);
    const onFinal = () => this.isLoading = false;
    this.mapBll.saveLayer(layer, this.context, onResult, this.flow, onFinal);
  }

}
