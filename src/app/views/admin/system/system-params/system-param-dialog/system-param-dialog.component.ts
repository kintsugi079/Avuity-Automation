import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { focusElement } from '../../../../../utils/utils';
import { SystemParamsBll } from '../system-params.bll';
import { SystemParamVM } from '../system-params.model';

interface DialogData {
  param: SystemParamVM;
  bll: SystemParamsBll;
  flow: 'readonly' | 'edit' | 'create';
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-system-param-dialog',
  templateUrl: './system-param-dialog.component.html',
  styleUrls: ['./system-param-dialog.component.scss']
})
export class SystemParamDialogComponent extends Base implements OnInit {

  isLoading: boolean = true;

  busy: boolean;

  form: FormGroup;

  private initialValues: any;

  get param(): SystemParamVM {
    return this.data.param;
  }

  get listBll(): SystemParamsBll {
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
    const txt = 'System Param';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.param.name}`;
  }

  get isOperationRunning(): boolean {
    return this.busy || this.isLoading;
  }

  get canReset(): boolean {
    return this.dirty;
  }

  get allowUpdate(): boolean {
    return this.param.isUserEditable;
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

  get isPositiveInteger(): boolean {
    return this.param.name == 'LOGIN_SESSION_TIMEOUT';
  }

  constructor(
    private dialogRef: MatDialogRef<SystemParamDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.createForm();
    this.addSubscription(this.listBll.groups$.subscribe(x => this.isLoading = x));
    this.listBll.loadParamGroups();
  }

  private createForm(): void {
    const a = this.param;
    this.form = this.formBuilder.group({
      groupId: [a.groupId, Validators.required],
      name: [a.name, Validators.required],
      value: [a.value, Validators.required],
      description: [a.description]
    });
    if (a.name == 'LOGIN_SESSION_TIMEOUT') {
      const control = this.getControl('value');
      control.addValidators([Validators.min(30), Validators.max(240)]);
    }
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

  hasError(key: string, validation: string): boolean {
    return this.getControl(key).hasError(validation);
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.param);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    this.getControl('value').enable({ emitEvent: false });
    this.getControl('description').enable({ emitEvent: false });
    focusElement('focusField');
  }

  onReset(): void {
    this.form.reset(this.initialValues);
  }

  onSave(): void {
    this.busy = true;
    let url = 'system-parameter/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'system-parameter/update';
      formData.append('SystemParameterId', this.param.id);
    }
    const param = this.get('name');
    formData.append('SystemParameterGroupId', this.get('groupId'));
    formData.append('parameterName', param);
    formData.append('parameterValue', this.get('value'));
    formData.append('parameterDesc', this.get('description'));
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow ? 'Updated successfully' : `System Param "${param}" created`;
          this.listBll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.listBll.errorFn
      }), 'saveSystemParamSub');
  }

}
