import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { focusElement } from '../../../../../utils/utils';
import { WayfinderConfigBll } from '../wayfinder-config.bll';
import { WayfinderConfigVM } from '../wayfinder-configs.model';

interface DialogData {
  config: WayfinderConfigVM;
  flow: 'readonly' | 'edit' | 'create';
  readonly bll?: WayfinderConfigBll;
}

@Component({
  standalone: false,
  selector: 'app-copy-wayfinder-config',
  templateUrl: './copy-wayfinder-config.component.html',
  styleUrls: ['./copy-wayfinder-config.component.scss'],
  providers: [WayfinderConfigBll]
})
export class CopyWayfinderConfigComponent extends Base implements OnInit {

  isLoading: boolean;

  busy: boolean;

  form: FormGroup;

  readonly isFloorDisabled = (x: any) => {
    if (this.isEditFlow) {
      return x.MapId == this.config.mapId;
    }
    return false;
  };

  private initialValues: any;

  get config(): WayfinderConfigVM {
    return this.data.config;
  }

  get bll(): WayfinderConfigBll {
    return this.data.bll || this._bll;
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
    const txt = 'Wayfinder Configuration';
    if (this.isCreationFlow) {
      return `Clone ${txt}`;
    }
    const name = this.copyConfigName || txt;
    return `${this.isEditFlow ? 'Copy' : ''} ${name}`;
  }

  get copyConfigName(): string {
    const id = this.get('copyModelId');
    const configs = this.bll.configs || [];
    return (id && configs.find(x => x.MapId == id)?.mapName) || '';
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

  constructor(
    private dialogRef: MatDialogRef<CopyWayfinderConfigComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private _bll: WayfinderConfigBll,
    private formBuilder: FormBuilder
  ) {
    super();
  }

  ngOnInit(): void {
    this.createForm();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    if (!this.bll.configs) {
      this.bll.loadConfigs(true, this.isCreationFlow);
    }
  }

  private createForm(): void {
    const a = this.config;
    this.form = this.formBuilder.group({
      copyModelId: [undefined, Validators.required],
      mapId: [a.mapId, Validators.required]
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
    this.dialogRef.close(this.config);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    focusElement('focusField');
  }

  onReset(): void {
    this.form.reset(this.initialValues);
  }

  onSave(): void {
    this.busy = true;
    const isEditFlow = this.isEditFlow;
    const copyConfigId = this.get('copyModelId');
    let url = `way-finder/create-way-finder?copyModelId=${copyConfigId}`;
    if (isEditFlow) {
      url = `way-finder/update-way-finder?copyModelId=${copyConfigId}`;
    }
    const formData = new FormData();
    formData.append('MapId', this.get('mapId'));
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = isEditFlow
            ? 'Copied successfully'
            : 'Cloned successfully';
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.bll.errorFn
      }), 'copyConfigSub');
  }

}
