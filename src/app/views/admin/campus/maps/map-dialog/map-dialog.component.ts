import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { Dimension, IFile, ImageFileValidation } from '../../../../../commons/file-wrap';
import { boolToNumberStr, focusElement } from '../../../../../utils/utils';
import { MapDetailBll } from '../map-detail.bll';
import { MapsBll } from '../maps.bll';
import { MapDetailVM } from '../maps.model';

interface DialogData {
  map: MapDetailVM;
  flow: 'readonly' | 'edit' | 'create';
  readonly bll: MapsBll;
  readonly canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-map-dialog',
  templateUrl: './map-dialog.component.html',
  styleUrls: ['./map-dialog.component.scss'],
  providers: [MapDetailBll]
})
export class MapDialogComponent extends Base implements OnInit {

  isLoading: boolean;

  busy: boolean;

  form: FormGroup;

  readonly imageFileValidation: ImageFileValidation = {
    size: {}, // in KB
    dimension: {
      min: {
        width: 100,
        height: 100
      },
      max: {
        width: 3200,
        height: 2400
      }
    } // in px
  };

  readonly imageBox: Dimension = { width: '150px', height: '100px' };

  readonly isFloorDisabled = (x: any) => !!x.MapId;

  private initialValues: any;

  private imageFile: IFile;

  get map(): MapDetailVM {
    return this.data.map;
  }

  get listBll(): MapsBll {
    return this.data.bll;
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

  get title(): string {
    const txt = 'Map';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.map.name}`;
  }

  get isOperationRunning(): boolean {
    return this.busy || this.isLoading;
  }

  get canReset(): boolean {
    return this.dirty;
  }

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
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

  constructor(
    private dialogRef: MatDialogRef<MapDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    public bll: MapDetailBll
  ) {
    super();
  }

  ngOnInit(): void {
    this.createForm();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.busy$.subscribe(x => this.busy = x));
    this.bll.setFlow(this.flow);
    this.bll.loadBuildings();
    if (this.isCreationFlow) {
      return;
    }
    this.bll.loadMapDetail(this.map.id, (map: MapDetailVM) => {
      this.data.map = map;
      this.updateForm();
    });
  }

  private updateForm(): void {
    this.getControl('assetEnabled').setValue(this.map.assetEnabled);
    this.getControl('image').setValue(this.map.image);
    this.storeValues();
  }

  private createForm(): void {
    const a = this.map;
    this.bll.building = a.building;
    this.form = this.formBuilder.group({
      name: [a.name, Validators.required],
      buildingId: [a.buildingId, Validators.required],
      floorId: [a.floorId, Validators.required],
      assetEnabled: [a.assetEnabled],
      image: [a.image, Validators.required]
    });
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

  buildingTxt(): string {
    return this.map.building;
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

  close(): void {
    this.dialogRef.close(this.map);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    focusElement('focusField');
  }

  onReset(): void {
    this.form.reset(this.initialValues);
    if (this.imageFile) {
      this.imageFile.clear();
    }
  }

  onLoad(file: IFile): void {
    this.imageFile = file;
  }

  onSave(): void {
    this.busy = true;
    let url = 'map/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'map/update';
      formData.append('MapId', this.map.id);
    }
    const name = this.get('name');
    formData.append('mapName', name);
    formData.append('BuildingId', this.get('buildingId'));
    formData.append('FloorId', this.get('floorId'));
    formData.append('assetEnabled', boolToNumberStr(this.get('assetEnabled')));
    const file = this.imageFile?.file;
    if (file) {
      formData.append('mapImage', file);
    }

    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow
            ? 'Map updated successfully'
            : `Map "${name}" created successfully`;
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          this.map.imageUpdated = this.isEditFlow && !!file;
          this.close();
        },
        error: this.bll.errorFn
      }), 'saveMapSub');
  }

}
