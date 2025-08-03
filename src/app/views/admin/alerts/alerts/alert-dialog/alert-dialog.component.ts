import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IonicModule } from '@ionic/angular';
import { ResizeSensor } from 'css-element-queries';
import { finalize, take } from 'rxjs';
import { BaseMoment } from '../../../../../commons/base.moment';
import { DatesSelection } from '../../../../../commons/dates';
import { ApiService } from '../../../../../services/api/api.service';
import { validateEmail } from '../../../../../utils/forms';
import { focusElement } from '../../../../../utils/utils';
import { MatTimeRangeModule } from '../../../../../views/shared/fields/material/time-range/time-range.module';
import { MatDateRangeModule } from '../../../../shared/fields/material/date-range/date-range.module';
import { MultiSelectComponent } from '../../../../shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectModule } from '../../../../shared/fields/material/search-select/search-select.module';
import { SingleSelectComponent } from '../../../../shared/fields/material/single-select/single-select.component';
import { WeekdaysComponent } from '../../../../shared/fields/weekdays/weekdays.component';
import { AlertDetailBll } from '../alert-detail.bll';
import { AlertsBll } from '../alerts.bll';
import { AlertDetail } from '../alerts.model';
import { MaterialModule } from '../material.module';

interface DialogData {
  alert: AlertDetail;
  bll: AlertsBll;
  flow: 'readonly' | 'edit' | 'create';
  canUpdate: boolean;
}

@Component({
  standalone: true,
  selector: 'app-alert-dialog',
  templateUrl: './alert-dialog.component.html',
  styleUrls: ['./alert-dialog.component.scss'],
  providers: [AlertDetailBll],
  imports: [
    CommonModule,
    MaterialModule,
    SingleSelectComponent,
    MultiSelectComponent,
    MatSearchSelectModule,
    MatDateRangeModule,
    MatTimeRangeModule,
    WeekdaysComponent,
    IonicModule,
    ReactiveFormsModule
  ]
})
export class AlertDialogComponent extends BaseMoment implements OnInit {

  dateSelection: DatesSelection; // date picker

  isLoading: boolean;

  busy: boolean;

  form: FormGroup;

  private initialValues: any;

  private contentSize: number;

  private sensor: ResizeSensor;

  get alert(): AlertDetail {
    return this.data.alert;
  }

  get listBll(): AlertsBll {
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
    const txt = 'Alert';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt} - ${this.alert.alertName}`;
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
    let valid = this.form.valid && this.bll.valid;
    if (!this.isLineCounter) {
      valid = valid && !!this.get('alertSpecifier');
    }
    return valid;
  }

  get dirty(): boolean {
    return this.form.dirty || this.bll.dirty;
  }

  get isSmallScreen(): boolean {
    return this.contentSize < 400;
  }

  get singleColumn(): boolean {
    return this.isSmallScreen;
  }

  get isLineCounter(): boolean {
    return this.bll.alertType == 2;
  }

  get alertCondition(): string {
    const alert: any = {};
    alert.alertValue = this.get('alertValue');
    alert.alertValue2 = this.get('alertValue2');
    alert.alertSpecifier = this.get('alertSpecifier');
    alert.alertTypeId = this.get('alertTypeId');
    return this.bll.getAlertCondition(alert);
  }

  get emails(): string {
    return this.get('emails');
  }

  get errorEmail(): string | undefined {
    const emails = (this.emails || '').trim();
    if (!emails) {
      return '* Required';
    }
    const arr = emails.split(',');
    if (arr.some((x: string) => !validateEmail(x.trim()))) {
      return 'Invalid input';
    }
    return undefined;
  }

  constructor(
    private dialogRef: MatDialogRef<AlertDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder,
    public bll: AlertDetailBll,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    const content = document.getElementById('content');
    this.sensor = new ResizeSensor(content, () => {
      this.contentSize = content.clientWidth;
    });
    this.bll.setFlow(this.flow);
    this.bll.setAlert(this.alert);
    this.addSubscription(this.listBll.assets$.subscribe((res: any[]) => {
      this.bll.setAssets(res);
    }));
    this.createForm();
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.updateField$.subscribe((key: string) => {
      this.resetField(key);
    }));
    if (this.isCreationFlow) {
      return;
    }
    this.bll.loadAlertDetail();
    this.addSubscription(this.bll.alert$.subscribe(alert => {
      this.data.alert = alert;
      this.updateForm(alert);
    }));
  }

  protected onDestroy(): void {
    if (this.sensor) {
      this.sensor.detach();
    }
    super.onDestroy();
  }

  private resetField(key: string): void {
    const control = this.getControl(key);
    if (control) {
      control.reset(undefined, { emitEvent: false });
    }
  }

  private updateForm(alert: AlertDetail): void {
    if (!this.form) {
      return;
    }
    const controls: string[] = Object.keys(this.form.controls);
    controls.forEach((x: string) => {
      const control = this.getControl(x);
      let value = alert[x];
      if (x != 'weekDays' && Array.isArray(value)) {
        value = this.getIds(value);
      }
      control.setValue(value);
    });

    this.storeValues(false);
  }

  private createForm(): void {
    const a = this.alert;
    if (!this.isCreationFlow) {
      this.bll.startTime = a.startTime;
      this.bll.endTime = a.endTime;
    }
    const startDate = this.dayjs(a.startDate);
    const endDate = this.dayjs(a.endDate);
    this.dateSelection = { startDate, endDate };
    this.bll.dateRange = Object.assign({}, { from: startDate.toString(), to: endDate.toString() });
    const weekdays = this.isCreationFlow ? this.bll.weekdays : a.weekDays;
    const alertTypeId = this.isCreationFlow ? 1 : a.alertTypeId; // default value 1
    this.form = this.formBuilder.group({
      alertName: [a.alertName, Validators.required],
      weekDays: [weekdays, Validators.required],
      LocationId: [a.LocationId, Validators.required],
      buildings: [a.buildings, Validators.required],
      floors: [a.floors, Validators.required],
      areaCategoryId: [a.areaCategoryId],
      areaTypes: [a.areaTypes],
      areas: [a.areas, Validators.required],
      alertTypeId: [alertTypeId, Validators.required],
      alertValue: [a.alertValue, Validators.required],
      alertValue2: [a.alertValue2],
      alertSpecifier: [a.alertSpecifier],
      emails: [a.emails, Validators.required]
    });
    this.bll.setForm(this.form);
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

  private getIds(array: any[]): string[] {
    return array?.length ? array.map(x => x.id) : [];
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
    this.dialogRef.close(this.alert);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    this.getControl('value').enable({ emitEvent: false });
    this.getControl('description').enable({ emitEvent: false });
    focusElement('focusField');
  }

  onReset(): void {
    this.bll.dateChanged = false;
    this.bll.timeChanged = false;
    this.bll.dateError = false;
    this.bll.timeError = false;
    const a = this.alert;
    if (this.isCreationFlow) {
      this.bll.initTimes();
    } else {
      this.bll.startTime = a.startTime;
      this.bll.endTime = a.endTime;
    }
    const startDate = this.dayjs(a.startDate);
    const endDate = this.dayjs(a.endDate);
    this.dateSelection = { startDate: startDate, endDate: endDate };
    this.bll.dateRange = Object.assign({}, { from: startDate.toString(), to: endDate.toString() });
    this.bll.setReset(true);
    this.form.reset(this.initialValues);
    this.bll.setReset(false);
  }

  onSave(): void {
    this.busy = true;
    let url = 'alert/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'alert/update';
      formData.append('AlertId', String(this.alert.alertId));
    }
    const name = this.get('alertName');
    const startDate = this.moment(this.bll.dateRange.from).format('YYYY-MM-DD');
    const endDate = this.moment(this.bll.dateRange.to).format('YYYY-MM-DD');
    const alertValue2 = this.isLineCounter ? this.get('alertValue2') : '';
    formData.append('alertName', name);
    formData.append('startDate', startDate);
    formData.append('endDate', endDate);
    formData.append('startTime', this.bll.startTime);
    formData.append('endTime', this.bll.endTime);
    formData.append('weekDays', this.get('weekDays'));
    formData.append('LocationId', this.get('LocationId'));
    formData.append('buildingId', this.get('buildings'));
    formData.append('floorId', this.get('floors'));
    formData.append('areaCategoryId', this.get('areaCategoryId') || '');
    formData.append('areaTypeId', this.get('areaTypes') || '');
    formData.append('areas', this.get('areas') || '');
    formData.append('alertTypeId', this.get('alertTypeId'));
    formData.append('alertValue', this.get('alertValue'));
    formData.append('alertValue2', alertValue2);
    formData.append('alertSpecifier', this.get('alertSpecifier') || '');
    formData.append('emails', this.get('emails') || '');

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow ? 'Updated successfully' : `Alert "${name}" created`;
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.bll.errorFn
      }), 'saveAlertSub');
  }

}
