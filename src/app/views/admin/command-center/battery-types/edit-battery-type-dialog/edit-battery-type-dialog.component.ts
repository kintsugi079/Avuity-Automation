import { HttpStatusCode } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { isNullOrWhitespace } from '../../../../../utils/utils';
import { BatteryType } from '../battery-types.model';

interface DialogData {
  type: BatteryType;
}

@Component({
  standalone: false,
  selector: 'app-edit-battery-type-dialog',
  templateUrl: './edit-battery-type-dialog.component.html',
  styleUrls: ['./edit-battery-type-dialog.component.scss']
})
export class EditBatteryTypeDialogComponent extends Base implements OnInit {

  private id: string;

  busy: boolean;

  isEditFlow: boolean;

  name: string;

  value: string;

  get type(): BatteryType {
    return this.data.type;
  }

  get batteryTypeName(): string | undefined {
    return this.type?.name;
  }

  get batteryValue(): string | undefined {
    return this.type?.value;
  }

  get canSave(): boolean {
    const canSave = !this.busy && !isNullOrWhitespace(this.name) && !!this.value;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get dirty(): boolean {
    return this.batteryTypeName != this.name || this.batteryValue != this.value;
  }

  constructor(
    private dialogRef: MatDialogRef<EditBatteryTypeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.id = this.type?.BatteryTypeId;
    this.isEditFlow = !!this.id;
    this.name = this.batteryTypeName;
    this.value = this.batteryValue;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.type);
  }

  onEnter(): void {
    this.save();
  }

  onSave(): void {
    this.save();
  }

  private save(): void {
    this.busy = true;
    const url = 'battery-type-management/create-update-battery-type';
    const formData = new FormData();
    if (this.isEditFlow) {
      formData.append('BatteryTypeId', `${this.id}`);
    }
    formData.append('name', this.name);
    formData.append('value', this.value);
    this.addSubscription(this.api.post(url, formData, true)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          this.close();
        },
        error: (error: any) => {
          switch (error.status) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            case HttpStatusCode.Unauthorized:
            case HttpStatusCode.Forbidden:
              this.cancel();
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'updateBatteryTypeSub');
  }

}
