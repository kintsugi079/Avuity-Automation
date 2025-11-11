import { HttpStatusCode } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { isNullOrWhitespace } from '../../../../../utils/utils';
import { DeviceType, Firmware } from '../firmware-types.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatFormFieldModule } from '@angular/material/form-field';

interface DialogData {
  firmware: Firmware;
}

@Component({
  standalone: true,
  selector: 'app-edit-firmware-dialog',
  templateUrl: './edit-firmware-dialog.component.html',
  styleUrls: ['./edit-firmware-dialog.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatProgressBarModule
  ]
})
export class EditFirmwareDialogComponent extends Base implements OnInit {

  private id: string;

  busy: boolean;

  isEditFlow: boolean;

  location: string;

  get firmware(): Firmware {
    return this.data.firmware;
  }

  get deviceType(): DeviceType {
    return this.firmware.DeviceType;
  }

  get firmwareType(): string {
    return this.firmware.FirmwareType;
  }

  get client(): string {
    return this.firmware.ClientId;
  }

  get firmwareTypeId(): string {
    return this.firmware.FirmwareTypeId;
  }

  get firmwareLocation(): string | undefined {
    return this.firmware.FirmwareLocation;
  }

  get isGateway(): boolean {
    return this.deviceType == DeviceType.Gateway;
  }

  get isSensor(): boolean {
    return this.deviceType == DeviceType.Sensor;
  }

  get canSave(): boolean {
    const canSave = !this.busy && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    const valid = !isNullOrWhitespace(this.location)
      && this.location.startsWith('http');
    if (this.isGateway) {
      return valid && this.location.endsWith('.zip');
    }
    if (this.isSensor) {
      return valid && this.location.endsWith('.bin');
    }
  }

  get dirty(): boolean {
    return this.firmwareLocation != this.location;
  }

  constructor(
    private dialogRef: MatDialogRef<EditFirmwareDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.id = this.firmware.FirmwareId;
    this.isEditFlow = !!this.id;
    this.location = this.firmwareLocation;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.firmware);
  }

  onEnter(): void {
    this.save();
  }

  onSave(): void {
    this.save();
  }

  private save(): void {
    this.busy = true;
    const url = 'firmware-management/create-update-firmware';
    const formData = new FormData();
    if (this.isEditFlow) {
      formData.append('FirmwareId', `${this.id}`);
    }
    formData.append('FirmwareTypeId', this.firmwareTypeId);
    formData.append('FirmwareLocation', this.location);
    this.addSubscription(this.api.post(url, formData, true)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: (res: any) => {
          const firmware = res?.data;
          if (!this.isEditFlow && firmware) {
            this.firmware.FirmwareId = String(firmware.FirmwareId);
            this.firmware.FirmwareTypeId = firmware.FirmwareTypeId;
            this.firmware.FirmwareLocation = firmware.FirmwareLocation;
          }
          this.close();
        },
        error: (error: any) => {
          switch (error.status) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            case HttpStatusCode.Unauthorized:
            case HttpStatusCode.Forbidden:
              this.cancel();
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'updateFirmwareSub');
  }

}
