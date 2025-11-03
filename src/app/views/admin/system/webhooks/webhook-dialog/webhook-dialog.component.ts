import { DragDropModule } from '@angular/cdk/drag-drop';
import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { ResizeSensor } from 'css-element-queries';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { Time, fullTimeValues } from '../../../../../commons/time-picker';
import { ApiService } from '../../../../../services/api/api.service';
import { focusElement } from '../../../../../utils/utils';
import { MatMultiSelectComponent } from '../../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSingleSelectComponent } from '../../../../../views/shared/fields/material/single-select/single-select.component';
import { WebhooksBll } from '../webhooks.bll';
import { ReportFrequency, WebhookType, WebhookVM } from '../webhooks.model';
import { WebhookDetailBll } from './webhook-detail.bll';

interface DialogData {
  config: WebhookVM;
  bll: WebhooksBll;
  flow: 'readonly' | 'edit' | 'create';
  canUpdate: boolean;
}

@Component({
  standalone: true,
  selector: 'app-webhook-dialog',
  templateUrl: './webhook-dialog.component.html',
  styleUrls: ['./webhook-dialog.component.scss'],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    // Material
    DragDropModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatIconModule,
    MatProgressBarModule,
    // Material
    MatSingleSelectComponent,
    MatMultiSelectComponent
  ],
  providers: [WebhookDetailBll]
})
export class WebhookDialogComponent extends Base implements OnInit {

  isLoading: boolean = true;

  busy: boolean;

  form: FormGroup;

  timeValues: Time[] = [...fullTimeValues];

  private initialValues: any;

  private contentSize: number;

  private sensor: ResizeSensor;

  get config(): WebhookVM {
    return this.data.config;
  }

  get listBll(): WebhooksBll {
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
    const txt = 'Webhook';
    if (this.isCreationFlow) {
      return `Create ${txt}`;
    }
    return `${this.isEditFlow ? 'Edit' : ''} ${txt}`;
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
    return this.contentSize < 400;
  }

  get singleColumn(): boolean {
    return this.isSmallScreen || this.isCreationFlow;
  }

  get historical(): boolean {
    return this.get('type') == WebhookType.Historical;
  }

  constructor(
    private dialogRef: MatDialogRef<WebhookDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    public bll: WebhookDetailBll,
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
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.createForm();
    this.bll.init(this.config);
  }

  protected onDestroy(): void {
    if (this.sensor) {
      this.sensor.detach();
    }
    super.onDestroy();
  }

  private createForm(): void {
    const a = this.config;
    this.form = this.formBuilder.group({
      locationId: [a.locationId, Validators.required],
      buildingId: [a.buildingId, Validators.required],
      floors: [a.floors, Validators.required],
      endpoint: [a.endpoint, Validators.required],
      type: [a.type],
      groupBy: [a.groupBy || 'AREA', Validators.required],
      reportTime: [a.reportTime],
      frequency: [a.frequency],
      dayOfWeek: [a.dayOfWeek]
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

  onLocationChanged(event: any): void {
    this.bll.onLocationChanged(event);
  }

  onBuildingChanged(event: any): void {
    this.bll.onBuildingChanged(event);
    const floors = this.bll.floors || [];
    const ids = floors.map(x => x.FloorId);
    this.getControl('floors').setValue(ids);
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
    let url = 'webhook/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'webhook/update';
      formData.append('WebhookConfigId', this.config.id);
    }
    const floors = (this.get('floors') || []).join();
    const type = this.get('type') || '';
    formData.append('LocationId', this.get('locationId'));
    formData.append('BuildingId', this.get('buildingId'));
    formData.append('floors', floors);
    formData.append('endpoint', this.get('endpoint'));
    formData.append('Type', type);
    if (type == WebhookType.Historical) {
      let reportTime = this.get('reportTime');
      reportTime = reportTime ? this.bll.moment(reportTime, 'hh:mm A').format('hh:mm A') : '';
      const frequency = this.get('frequency') || '';
      const dayOfWeek = frequency == ReportFrequency.Weekly ? this.get('dayOfWeek') : undefined;
      formData.append('reportTime', reportTime);
      formData.append('frequency', frequency);
      if (dayOfWeek) formData.append('dayOfWeek', dayOfWeek);
    } else {
      formData.append('reportTime', '');
      formData.append('frequency', '');
      formData.append('dayOfWeek', '');
      formData.append('groupBy', this.get('groupBy'));
    }

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow ? 'Updated successfully' : 'Webhook created';
          this.listBll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: this.listBll.errorFn
      }), 'saveWebhookSub');
  }

}
