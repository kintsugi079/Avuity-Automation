import { DragDropModule } from '@angular/cdk/drag-drop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { HttpStatusCode } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule, NavController } from '@ionic/angular';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { focusElement, isNullOrWhitespace } from '../../../../../utils/utils';
import { SensorsBll } from '../sensors.bll';
import { Note, SensorVM } from '../sensors.model';

interface DialogData {
  readonly sensor: SensorVM;
  readonly note?: Note;
  flow: 'readonly' | 'edit' | 'create' | 'upload';
  external?: boolean;
}

@Component({
  standalone: true,
  selector: 'app-sensor-dialog',
  templateUrl: './sensor-dialog.component.html',
  styleUrls: ['./sensor-dialog.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    DragDropModule,
    ScrollingModule,
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatSelectModule
  ],
  providers: [SensorsBll]
})
export class SensorDialogComponent extends Base implements OnInit {

  isLoading: boolean;

  busy: boolean;

  NetworkId: string;

  SensorId: string;

  SensorCode: string;

  SensorTypeId: string;

  showSensorCode: boolean = false;

  showSensorId: boolean = false;

  sensorTypes: any[];

  networks: any[];

  url: any;

  csvError: boolean;

  fileName: any;

  Note: any;

  NewSensorId: any;

  get sensor(): SensorVM {
    return this.data.sensor;
  }

  get note(): Note {
    return this.data.note;
  }

  get noteName(): string {
    return this.note?.note;
  }

  get noteId(): string {
    return this.note?.id;
  }

  get VMNetworkId(): string {
    return this.sensor.NetworkId;
  }

  get VMSensorId(): string {
    return this.sensor.SensorId;
  }

  get VMSensorTypeId(): string {
    return this.sensor.SensorTypeId;
  }

  get flow(): string {
    return this.data.flow;
  }

  get isViewOnly(): boolean {
    return this.flow == 'readonly';
  }

  get isEditFlow(): boolean {
    return this.flow == 'edit';
  }

  get isCreationFlow(): boolean {
    return this.flow == 'create';
  }

  get isUploadFlow(): boolean {
    return this.flow == 'upload';
  }

  get isCreateNoteFlow(): boolean {
    return this.flow == 'create note';
  }

  get isUpdateNoteFlow(): boolean {
    return this.flow == 'update note';
  }

  get isReplaceSensor(): boolean {
    return this.flow == 'Replace Sensor';
  }

  get title(): string {
    const txt = 'Sensor';
    if (this.isViewOnly) {
      return `${txt} - ${this.SensorId}`;
    }
    else if (this.isUploadFlow) {
      return 'Bulk Sensors Upload';
    }
    else if (this.isCreateNoteFlow) {
      return 'Create Note';
    }
    else if (this.isUpdateNoteFlow) {
      return 'Edit Note';
    }
    else if (this.isReplaceSensor) {
      return 'Replace Sensor';
    }
    return `${this.isCreationFlow ? 'Create' : 'Edit'} ${txt}`;
  }

  get canSave(): boolean {
    const canSave = !this.busy && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    if (this.isCreateNoteFlow || this.isUpdateNoteFlow)
      return !isNullOrWhitespace(this.Note)
    else if (this.isReplaceSensor) {
      return !isNullOrWhitespace(this.NewSensorId)
    }
    else
      return !isNullOrWhitespace(this.SensorId)
        && !isNullOrWhitespace(this.NetworkId);
  }

  get dirty(): boolean {
    return this.VMSensorId != this.SensorId
      || this.VMNetworkId != this.NetworkId
      || this.VMSensorTypeId != this.SensorTypeId;
  }

  get isExternal(): boolean {
    return this.data.external;
  }

  get isNetworkFieldDisabled(): boolean {
    return this.isCreationFlow && this.isExternal && !!this.data.sensor?.NetworkId;
  }

  constructor(
    private dialogRef: MatDialogRef<SensorDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private nav: NavController,
    public bll: SensorsBll
  ) {
    super();
  }

  ngOnInit(): void {

    this.addSubscription(this.bll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.bll.networks$.subscribe(res => {
      if (res) {
        this.networks = res;
      }
    }));

    this.addSubscription(this.bll.sensorTypes$.subscribe(res => {
      if (res) {
        this.sensorTypes = res;
        if (this.sensorTypes.length) {
          this.setDefaultSensorSelection();
        }
      }
    }));

    this.bll.loadAssets();

    this.NetworkId = this.VMNetworkId;
    this.SensorId = this.VMSensorId;
    this.SensorTypeId = this.VMSensorTypeId;
    this.Note = this.noteName;
  }

  private setDefaultSensorSelection(): void {
    const to = setTimeout(() => {
      clearTimeout(to);
      if (this.isDestroyed) {
        return;
      }
      const sensor = this.sensorTypes.find(x => x.sensorTypeName == 'VUAI_SENSOR');
      if (sensor) {
        this.SensorTypeId = sensor.SensorTypeId;
        // Trigger the field visibility logic for the default sensor type
        this.updateFieldVisibility(sensor.sensorTypeName);
      }
    });
  }

  private updateFieldVisibility(sensorTypeName: string): void {
    this.showSensorId = ['VUAI_SENSOR', 'MONNIT_PIR', 'OCCUPANCY_SENSOR', 'XOVIS_SENSOR', 'MS_PIR'].includes(sensorTypeName);

    this.showSensorCode = ['MONNIT_PIR'].includes(sensorTypeName);

    // Clear Sensor Code if not showing it
    if (!this.showSensorCode) {
      this.SensorCode = '';
    }
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.sensor);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    focusElement('focusField');
  }

  // This method is called when the sensor type dropdown value is changed
  onSensorTypeChange(event: any): void {
    const selectedSensorTypeName = this.sensorTypes.find(sensor => sensor.SensorTypeId === event.value)?.sensorTypeName;
    if (selectedSensorTypeName) {
      this.updateFieldVisibility(selectedSensorTypeName);
    }
  }

  uploadFile(event: any): void {
    this.url = event.target.files[0];
    this.fileName = this.url.name;

    if (event.target.files[0].type === 'text/csv' || event.target.files[0].name.endsWith('.csv')) {
      this.csvError = false;
    } else {
      this.csvError = true;
    }

    const reader = new FileReader();
    reader.readAsDataURL(event.target.files[0]);
  }

  onUploadSensor(): void {
    this.busy = true;
    const formData = new FormData();
    formData.append('SensorTypeId', this.SensorTypeId);
    formData.append('file', this.url);

    const url: string = 'sensor/bulk-upload';

    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.busy = false;
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.bll.toast.showSnackbar({
              message: 'Sensors Uploaded Successfully.',
              panelClass: 'success'
            });
            this.dialogRef.close(true)
          }
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.bll.toast.showSnackbar({ message: error.error?.message, panelClass: 'error' });
              break;
            default:
              this.bll.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'uploadSub');

  }

  onSave(): void {
    this.busy = true;
    let url = 'sensor/create';
    const formData = new FormData();
    formData.append('NetworkId', this.NetworkId);
    formData.append('SensorId', this.SensorId);
    formData.append('SensorTypeId', this.SensorTypeId);
    formData.append('sensorCode', this.SensorCode);
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: any = this.isEditFlow ? 'Updated successfully' : `Sensor Id '${this.SensorId}' created`;
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();

          if (!this.isExternal) {
            this.nav.navigateForward(`sensors/view-sensor/${this.SensorId}`);
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.bll.toast.presentToast(error.error?.message);
              break;
            default:
              this.bll.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'saveSensorSub');
  }

  onSaveNote(): void {
    this.busy = true;
    let url = 'sensor-note/create';
    const formData = new FormData();
    formData.append('SensorId', this.VMSensorId);
    formData.append('note', this.Note);
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: any = 'Sensor Note Created Successfully';
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.bll.toast.presentToast(error.error?.message);
              break;
            default:
              this.bll.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'saveSensorNoteSub');
  }

  onUpdateNote(): void {
    this.busy = true;
    let url = 'sensor-note/update';
    const formData = new FormData();
    formData.append('id', this.noteId);
    formData.append('SensorId', this.VMSensorId);
    formData.append('note', this.Note);
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: any = 'Sensor Note Updated Successfully';
          this.bll.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.bll.toast.presentToast(error.error?.message);
              break;
            default:
              this.bll.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'saveSensorNoteSub');
  }

  onReplaceSensor(): void {
    this.busy = true;
    let url = 'sensor/replace-sensor';
    const formData = new FormData();
    formData.append('newSensorId', this.NewSensorId);
    formData.append('oldSensorId', this.VMSensorId);
    this.addSubscription(this.bll.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.bll.toast.showSnackbar({ message: res.message, panelClass: 'success' });
            this.close();
            this.nav.navigateRoot(`sensors/view-sensor/${this.NewSensorId}`, { replaceUrl: true });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.bll.toast.presentToast(error.error?.message);
              break;
            default:
              this.bll.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'replaceSensorSub');
  }

}
