import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { focusElement } from '../../../../../utils/utils';
import { NotificationDetailBll } from '../notification-detail.bll';
import { NotificationsBll } from '../notifications.bll';
import { NotificationVM, UserFilterParams } from '../notifications.model';

interface DialogData {
  notification: NotificationVM;
  bll: NotificationsBll;
  flow: 'readonly' | 'edit' | 'create';
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-notification-dialog',
  templateUrl: './notification-dialog.component.html',
  styleUrls: ['./notification-dialog.component.scss'],
  providers: [NotificationDetailBll]
})
export class NotificationDialogComponent extends Base implements OnInit {


  isLoading: boolean = true;

  busy: boolean;

  form: FormGroup;

  readonly extraHeaderColumns: string[] = [
    'header-select',
    'header-index',
    'header-username',
    'header-firstName',
    'header-lastName'
  ];

  readonly displayedColumns: string[] = [
    'select',
    'index',
    'username',
    'firstName',
    'lastName'
  ];

  private initialValues: any;

  private filters: UserFilterParams = {};

  get notification(): NotificationVM {
    return this.data.notification;
  }

  get listBll(): NotificationsBll {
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
    const txt = 'Notification';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.notification.name}`;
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

  get canUpdate(): boolean {
    return !this.isLoading && this.data.canUpdate;
  }

  get valid(): boolean {
    return this.form.valid;
  }

  get dirty(): boolean {
    return this.isFormDirty;
  }

  get isFormDirty(): boolean {
    return this.form.dirty;
  }

  get hasFilter(): boolean {
    return !!Object.keys(this.filters).length;
  }

  
  constructor(
    private dialogRef: MatDialogRef<NotificationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    private bll: NotificationDetailBll,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.createForm();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));

    this.bll.loadNotificationDetail(this.notification.id);
    this.addSubscription(this.bll.notification$.subscribe(() => {
      const notification = this.bll.notification;
      this.data.notification = notification;
      this.updateDetail(notification);

    }));
  
  }

  private updateDetail(notification: NotificationVM): void {
    if (!this.form) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      const value = notification[x];
      control.setValue(value);
    });
    this.storeValues();
  }

  private createForm(): void {
    const a = this.notification;
    this.form = this.formBuilder.group({
      description: [a.description],
      interval: [a.interval],
      emails : [a.emails, [Validators.required, this.validateEmail()]]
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
    this.dialogRef.close(this.notification);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    this.form.enable({ emitEvent: false });
    focusElement('focusField');
  }

  onReset(): void {
    this.form.reset(this.initialValues);
  }

  private validateEmail() {
    return (control: FormControl) => {
      const pattern = new RegExp('^([a-z0-9\\+_\\-]+)(\\.[a-z0-9\\+_\\-]+)*@([a-z0-9\\-]+\\.)+[a-z]{2,6}$', 'i');
      let validEmail = true;
      if (control.value && typeof control.value == 'string') {
        const emails = control.value.replace(/\s/g, '').split(',').filter((mail: any) => mail.trim());
        for (const email of emails) {
          if (email && !pattern.test(email)) {
            validEmail = false;
          }
        }
      }
      return validEmail ? null : { invalid_email: true };
    };
  }

  onSave(): void {
    this.busy = true;
    let url = 'notification/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'notification/update';
      formData.append('NotificationId', this.notification.id);
    }
    const name = this.notification.name;
    formData.append('notificationName', name);
    formData.append('description', this.get('description'));
    formData.append('interval', this.get('interval'));
    formData.append('emails', this.get('emails'));
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow ? 'Updated successfully' : `Notification "${name}" created`;
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.bll.errorFn
      }), 'saveNotificationSub');
  }

  rowIndex(i: number): number {
    return (i + 1);
  }


}
