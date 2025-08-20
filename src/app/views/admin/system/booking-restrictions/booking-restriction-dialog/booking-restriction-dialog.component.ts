import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ResizeSensor } from 'css-element-queries';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { boolToNumberStr, focusElement } from '../../../../../utils/utils';
import { BookingRestrictionDetailBll } from '../booking-restriction-detail.bll';
import { BookingRestrictionsBll } from '../booking-restrictions.bll';
import { BookingRestrictionDetailVM, BookingRestrictionVM } from '../booking-restrictions.model';

interface DialogData {
  restriction: BookingRestrictionVM;
  bll: BookingRestrictionsBll;
  flow: 'readonly' | 'edit' | 'create';
  canUpdate: boolean;
}

@Component({
  standalone: false,
  selector: 'app-booking-restriction-dialog',
  templateUrl: './booking-restriction-dialog.component.html',
  styleUrls: ['./booking-restriction-dialog.component.scss'],
  providers: [BookingRestrictionDetailBll]
})
export class BookingRestrictionDialogComponent extends Base implements OnInit {

  isLoading: boolean = true;

  busy: boolean;

  form: FormGroup;

  private initialValues: any;

  private contentSize: number;

  private sensor: ResizeSensor;

  get restriction(): any {
    return this.data.restriction;
  }

  get listBll(): BookingRestrictionsBll {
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
    const txt = 'Booking Restriction';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.restriction.name}`;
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
    return this.isSmallScreen;
  }

  constructor(
    private dialogRef: MatDialogRef<BookingRestrictionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public bll: BookingRestrictionDetailBll,
    private formBuilder: FormBuilder,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    const content = document.getElementById('content');
    this.sensor = new ResizeSensor(content, () => {
      this.contentSize = content.clientWidth;
    });
    this.createForm();
    const floorsControl = this.getControl('floors');
    this.addSubscription(floorsControl.valueChanges
      .subscribe(floors => {
        this.bll.loadAreaGroups(floors, () => {
          const groups = this.bll.areaGroups || [];
          const control = this.getControl('areaGroups');
          const ids: string[] = this.get('areaGroups') || [];
          const selection = groups.filter(x => ids.includes(x.value)).map(x => x.value);
          control.setValue(selection);
        });
      }));
    if (this.isCreationFlow) {
      this.isLoading = false;
      return;
    }
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadBookingRestrictionDetail(this.restriction.id);
    this.addSubscription(this.bll.bookingRestriction$.subscribe(() => {
      const restriction = this.bll.bookingRestriction;
      this.data.restriction = restriction;
      this.updateDetail(restriction);
    }));
  }

  protected onDestroy(): void {
    if (this.sensor) {
      this.sensor.detach();
    }
    super.onDestroy();
  }

  private updateDetail(restriction: BookingRestrictionDetailVM): void {
    if (!this.form) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      const value = restriction[x];
      control.setValue(value);
    });
    this.storeValues(false);
  }

  private createForm(): void {
    const a = this.restriction;
    a.weekdays = this.isCreationFlow ? [0, 1, 2, 3, 4] : a.weekdays; 
    this.form = this.formBuilder.group({
      name: [a.name, Validators.required],
      weeklyLimit: [a.weeklyLimit],
      floors: [a.floors, Validators.required],
      areaGroups: [a.areaGroups],
      weekdays: [a.weekdays],
      allowOtherSite: [a.allowOtherSite],
      users: [a.users]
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
    this.dialogRef.close(this.restriction);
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
    let url = 'booking-restriction/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'booking-restriction/update';
      formData.append('UserGroupId', this.restriction.id);
    }
    const name = this.get('name');
    const areaGroups = this.get('areaGroups');
    formData.append('userGroupName', name);
    formData.append('weekly_limit', this.get('weeklyLimit') || '0');
    formData.append('floors', this.get('floors'));
    if (areaGroups?.length) {
      formData.append('areaGroups', areaGroups);
    }
    formData.append('weekDays', this.get('weekdays'));
    formData.append('allowOtherSite', boolToNumberStr(this.get('allowOtherSite')));
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string =
            this.isEditFlow ?
              'Updated successfully' :
              `Booking Restriction '${name}' created`;
          this.listBll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.listBll.errorFn
      }), 'saveBookingRestrictionSub');
  }

}
