import { CommonModule } from '@angular/common';
import { HttpStatusCode } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { isNullOrWhitespace } from '../../../../../utils/utils';
import { NetworkType } from '../network-types.model';

interface DialogData {
  type: NetworkType;
}

@Component({
  standalone: true,
  selector: 'app-edit-network-type-dialog',
  templateUrl: './edit-network-type-dialog.component.html',
  styleUrls: ['./edit-network-type-dialog.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatProgressBarModule
  ]
})
export class EditNetworkTypeDialogComponent extends Base implements OnInit {

  private id: string;

  busy: boolean;

  isEditFlow: boolean;

  name: string;

  get type(): NetworkType {
    return this.data.type;
  }

  get networkTypeName(): string | undefined {
    return this.type?.networkTypeName;
  }

  get canSave(): boolean {
    const canSave = !this.busy && !isNullOrWhitespace(this.name);
    return this.isEditFlow ? (canSave && this.networkTypeName != this.name) : canSave;
  }

  constructor(
    private dialogRef: MatDialogRef<EditNetworkTypeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.id = this.type?.NetworkTypeId;
    this.isEditFlow = !!this.id;
    this.name = this.networkTypeName;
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
    const url = 'network-type-management/create-update-network-type';
    const formData = new FormData();
    if (this.isEditFlow) {
      formData.append('NetworkTypeId', `${this.id}`);
    }
    formData.append('networkTypeName', this.name);
    this.addSubscription(this.api.post(url, formData, true)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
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
      }), 'updateNetworkTypeSub');
  }

}
