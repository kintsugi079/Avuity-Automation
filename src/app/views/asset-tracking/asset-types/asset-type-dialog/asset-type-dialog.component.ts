import { HttpStatusCode } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../commons/base';
import { ApiService } from '../../../../services/api/api.service';
import { ToastService } from '../../../../services/toast/toast.service';
import { focusElement, isNullOrWhitespace } from '../../../../utils/utils';
import { AssetTypeVM } from '../asset-types.model';

interface DialogData {
  assetType: AssetTypeVM;
  flow: 'view' | 'edit' | 'create';
}

@Component({
  standalone: false,
  selector: 'app-asset-type-dialog',
  templateUrl: './asset-type-dialog.component.html',
  styleUrls: ['./asset-type-dialog.component.scss']
})
export class AssetTypeDialogComponent extends Base implements OnInit {

  busy: boolean;

  name: string;

  url: any;

  csvError: boolean;

  fileName: any;

  get assetType(): AssetTypeVM {
    return this.data.assetType;
  }

  get assetTypeId(): string {
    return this.assetType.id;
  }

  get assetTypeName(): string {
    return this.assetType.name;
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
    const txt = 'Asset Type';
    if (this.isViewOnly) {
      return `${txt} - ${this.assetTypeName}`;
    }
    return `${this.isCreationFlow ? 'Create' : 'Edit'} ${txt}`;
  }

  get canSave(): boolean {
    const canSave = !this.busy && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    return !isNullOrWhitespace(this.name);
  }

  get dirty(): boolean {
    return this.assetTypeName != this.name;
  }

  constructor(
    private dialogRef: MatDialogRef<AssetTypeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.name = this.assetType.name;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.assetType);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    focusElement('focusField');
  }

  onSave(): void {
    this.busy = true;
    let url = 'asset-type/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'asset-type/update';
      formData.append('assetTypeId', `${this.assetTypeId}`);
    }
    formData.append('assetTypeName', this.name);
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          let message: any = 'Asset Type created successfully';
          if (this.isEditFlow) {
            message = 'Asset Type updated successfully';
          }
          this.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: (error: any) => {
          switch (error.status) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'saveAssetTypeSub');
  }

}
