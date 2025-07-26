import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../../commons/base';
import { MapBll } from '../map.bll';
import { FloorConfigVM } from '../map.model';

interface DialogData {
  readonly bll: MapBll;
}

@Component({
  standalone: false,
  selector: 'floor-config',
  templateUrl: './floor-config.component.html',
  styleUrls: ['./floor-config.component.scss']
})
export class FloorConfigComponent extends Base implements OnInit {

  isLoading: boolean;

  modes: number[] = [0, 1, 2];

  form: FormGroup;

  timeChanged: boolean; // time picker

  startTime: string; // time picker

  endTime: string; // time picker

  timeError: boolean; // time picker

  private initialValues: any;

  get bll(): MapBll {
    return this.data.bll;
  }

  get config(): FloorConfigVM {
    return this.bll.floorConfig;
  }

  get isViewOnly(): boolean {
    return !this.bll.canUpdateMap;
  }

  get canSave(): boolean {
    return !this.isLoading && this.valid && this.dirty;
  }

  get canReset(): boolean {
    return this.dirty;
  }

  get valid(): boolean {
    return this.form.valid && !this.timeError;
  }

  get dirty(): boolean {
    return this.form.dirty || this.timeChanged;
  }

  constructor(private dialogRef: MatDialogRef<FloorConfigComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private formBuilder: FormBuilder
  ) {
    super();
  }

  ngOnInit(): void {
    this.createForm();
  }

  private createForm(): void {
    const a = this.config;
    this.startTime = a.startTime;
    this.endTime = a.endTime;
    this.form = this.formBuilder.group({
      mode: [a.mode || 0, Validators.required],
      interval: [a.interval, Validators.required],
      timeZone: [{ value: a.timeZone, disabled: true }, Validators.required]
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

  onTimesSelect(event: any): void {
    this.timeChanged = true;
    this.startTime = event.startTime;
    this.endTime = event.endTime;
    this.timeError = event.error;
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

  onReset(): void {
    this.form.reset(this.initialValues);
    const a = this.config;
    this.startTime = a.startTime;
    this.endTime = a.endTime;
    this.timeChanged = false;
    this.timeError = false;
  }

  onSave(): void {
    this.isLoading = true;
    const url: string = 'map/update-floor-config';
    const formData = new FormData();

    const mode = this.get('mode');
    const interval = this.get('interval');
    const timeZone = this.get('timeZone');

    formData.append('MapId', this.config.mapId);
    formData.append('mode', mode);
    formData.append('activities_interval', interval);
    formData.append('timeZone', timeZone || '');
    formData.append('start_time', this.startTime);
    formData.append('end_time', this.endTime);

    this.addSubscription(
      this.bll.api.post(url, formData)
        .pipe(take(1), finalize(() => this.isLoading = false))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            this.bll.toast.showSnackbar({
              message: res.message || 'Floor config updated successfully',
              panelClass: 'success'
            });
            this.config.mode = mode;
            this.config.interval = interval;
            this.config.startTime = this.startTime;
            this.config.endTime = this.endTime;
            this.close();
          },
          error: this.bll.errorFn
        }), 'updateFloorConfigSub');
  }

  quantize(): void {
    this.isLoading = true;
    const url: string = 'map/quantize-floor';
    const formData = new FormData();
    formData.append('MapId', this.config.mapId);

    this.addSubscription(
      this.bll.api.post(url, formData)
        .pipe(take(1), finalize(() => this.isLoading = false))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            this.bll.toast.showSnackbar({
              message: res.message,
              panelClass: 'success'
            });
          },
          error: this.bll.errorFn
        }), 'quantizeSub');
  }

}
