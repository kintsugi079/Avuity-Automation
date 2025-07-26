import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ResizeSensor } from 'css-element-queries';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { focusElement } from '../../../../../utils/utils';
import { UserRoleDetailBll } from '../user-role-detail.bll';
import { UserRolesBll } from '../user-roles.bll';
import { UserRoleVM } from '../user-roles.model';

interface DialogData {
  role: UserRoleVM;
  bll: UserRolesBll;
  flow: 'readonly' | 'edit' | 'create';
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-user-role-dialog',
  templateUrl: './user-role-dialog.component.html',
  styleUrls: ['./user-role-dialog.component.scss'],
  providers: [UserRoleDetailBll]
})
export class UserRoleDialogComponent extends Base implements OnInit {

  isLoading: boolean = true;

  busy: boolean;

  form: FormGroup;

  private initialValues: any;

  private contentSize: number;

  private sensor: ResizeSensor;

  get role(): UserRoleVM {
    return this.data.role;
  }

  get listBll(): UserRolesBll {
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
    const txt = 'User Role';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.role.name}`;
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

  get isSmallScreen(): boolean {
    return this.contentSize < 695;
  }

  get singleColumn(): boolean {
    return this.isSmallScreen || this.isCreationFlow;
  }

  constructor(
    private dialogRef: MatDialogRef<UserRoleDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private bll: UserRoleDetailBll,
    private formBuilder: FormBuilder
  ) {
    super();
  }

  ngOnInit(): void {
    const content = document.getElementById('content');
    this.sensor = new ResizeSensor(content, () => {
      this.contentSize = content.clientWidth;
    });
    this.createForm();
    if (this.isCreationFlow) {
      this.isLoading = false;
      return;
    }
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadRoleDetail(this.role.id);
    this.addSubscription(this.bll.role$.subscribe(() => {
      const role = this.bll.role;
      this.data.role = role;
      this.updateDetail(role);
    }));
  }

  protected onDestroy(): void {
    if (this.sensor) {
      this.sensor.detach();
    }
    super.onDestroy();
  }

  private updateDetail(role: UserRoleVM): void {
    if (!this.form) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      const value = role[x];
      control.setValue(value);
    });
    this.storeValues(false);
  }

  private createForm(): void {
    const a = this.role;
    this.form = this.formBuilder.group({
      name: [a.name, Validators.required],
      description: [a.description],
      locations: [a.locations],
      hierarchy: [a.hierarchy],
      accessList: [a.accessList]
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
    this.dialogRef.close(this.role);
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
    let url = 'user-role/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'user-role/update';
      formData.append('UserTypeId', this.role.id);
    }
    const role = this.get('name');
    let accessList = this.get('accessList');
    accessList = accessList ? accessList.join() : '';
    const hierarchy = this.get('hierarchy');
    formData.append('userRole', role);
    formData.append('description', this.get('description') || '');
    formData.append('LocationId', this.get('locations') || '');
    if (hierarchy) formData.append('hierarchy', hierarchy);
    formData.append('UserAccessRoleId', accessList);
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow ? 'Updated successfully' : `User Role "${role}" created`;
          this.listBll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.listBll.errorFn
      }), 'saveUserRoleSub');
  }

  onAccessChange(event: any): void {
    const selection = event.selection as string[];
    const control = this.getControl('accessList');
    control.setValue(selection);
    control.markAsDirty();
  }

}
