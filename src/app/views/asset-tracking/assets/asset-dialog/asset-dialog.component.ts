import { HttpStatusCode } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../commons/base';
import { ApiService } from '../../../../services/api/api.service';
import { ToastService } from '../../../../services/toast/toast.service';
import { focusElement, isNullOrWhitespace } from '../../../../utils/utils';
import { AssetVM } from '../assets.model';
import { AssetsBll } from '../assets.bll';

interface DialogData {
  asset: AssetVM;
  flow: 'view' | 'edit' | 'create';
}

@Component({
  standalone: false,
  selector: 'app-asset-dialog',
  templateUrl: './asset-dialog.component.html',
  styleUrls: ['./asset-dialog.component.scss'],
  providers: [AssetsBll]
})
export class AssetDialogComponent extends Base implements OnInit {

  busy: boolean;

  id: string;

  name: string;

  assetTypeId: string;

  url: any;

  csvError: boolean;

  fileName: any;

  get asset(): AssetVM {
    return this.data.asset;
  }

  get assetId(): string {
    return this.asset.id;
  }

  get assetName(): string {
    return this.asset.name;
  }

  get typeId(): string {
    return this.asset.typeId;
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
    const txt = 'Asset';
    if (this.isViewOnly) {
      return `${txt} - ${this.assetName}`;
    }
    return `${this.isCreationFlow ? 'Create' : 'Edit'} ${txt}`;
  }

  get canSave(): boolean {
    const canSave = !this.busy && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    return !isNullOrWhitespace(this.id) && !isNullOrWhitespace(this.name) && !isNullOrWhitespace(this.assetTypeId);
  }

  get dirty(): boolean {
    return this.assetId != this.id || this.assetName != this.name || this.typeId != this.assetTypeId;
  }

  constructor(
    private dialogRef: MatDialogRef<AssetDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService,
    public assetsBll: AssetsBll
  ) {
    super();
  }

  ngOnInit(): void {
    this.assetsBll.getAssetTypes();
    this.id = this.asset.id;
    this.name = this.asset.name;
    this.assetTypeId = this.asset.typeId;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.asset);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    focusElement('focusField');
  }

  onSave(): void {
    this.busy = true;
    let url = 'assets/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'assets/update';
    }
    formData.append('assetId', this.id);
    formData.append('assetName', this.name);
    formData.append('assetTypeId', this.assetTypeId);

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          let message: any = 'Asset created successfully';
          if (this.isEditFlow) {
            message = 'Asset updated successfully';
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
      }), 'saveAssetSub');
  }

}
