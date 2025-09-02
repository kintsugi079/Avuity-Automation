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
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { focusElement, isNullOrWhitespace } from '../../../../../utils/utils';
import { GatewaysBll } from '../gateways.bll';
import { GatewayVM, Note } from '../gateways.model';

interface DialogData {
  readonly gateway: GatewayVM;
  readonly note?: Note;
  flow: 'readonly' | 'edit' | 'create' | 'upload';
  external?: boolean;
}

@Component({
  standalone: true,
  selector: 'app-gateway-dialog',
  templateUrl: './gateway-dialog.component.html',
  styleUrls: ['./gateway-dialog.component.scss'],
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
  providers: [GatewaysBll]
})
export class GatewayDialogComponent extends Base implements OnInit {

  isLoading: boolean;

  busy: boolean;

  NetworkId: string;

  GatewayId: string;

  gatewayCode: string;

  gatewayType: string;

  gatewayTypes: any[];

  networks: any[];

  url: any;

  csvError: boolean;

  fileName: any;

  Note: any;

  get gateway(): GatewayVM {
    return this.data.gateway;
  }

  get note(): Note | undefined {
    return this.data.note;
  }

  get noteName(): string {
    return this.note?.note;
  }

  get noteId(): string {
    return this.note?.id;
  }

  get VMNetworkId(): string {
    return this.gateway.NetworkId;
  }

  get VMGatewayId(): string {
    return this.gateway.GatewayId;
  }

  get VMGatewayCode(): string {
    return this.gateway.gatewayCode;
  }

  get VMGatewayType(): string {
    return this.gateway.gatewayType;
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

  get title(): string {
    const txt = 'Gateway';
    if (this.isViewOnly) {
      return `${txt} - ${this.GatewayId}`;
    }
    else if (this.isUploadFlow) {
      return 'Bulk Gateways Upload';
    }
    else if (this.isCreateNoteFlow) {
      return 'Create Note';
    }
    else if (this.isUpdateNoteFlow) {
      return 'Edit Note';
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
    else
      return !isNullOrWhitespace(this.GatewayId)
        && !isNullOrWhitespace(this.NetworkId);
  }

  get dirty(): boolean {
    return this.VMGatewayId != this.GatewayId
      || this.VMNetworkId != this.NetworkId
      || this.VMGatewayCode != this.gatewayCode
      || this.VMGatewayType != this.gatewayType;
  }

  get isExternal(): boolean {
    return this.data.external;
  }

  get isNetworkFieldDisabled(): boolean {
    return this.isCreationFlow && this.isExternal && !!this.data.gateway?.NetworkId;
  }

  constructor(
    private dialogRef: MatDialogRef<GatewayDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService,
    public gatewaysBll: GatewaysBll,
    private router: Router
  ) {
    super();
  }

  ngOnInit(): void {

    this.addSubscription(this.gatewaysBll.isLoading$.subscribe(res => this.isLoading = res));
    this.addSubscription(this.gatewaysBll.networks$.subscribe(res => {
      if (res) {
        this.networks = res;
      }
    }));

    this.addSubscription(this.gatewaysBll.gatewayTypes$.subscribe(res => {
      if (res) {
        this.gatewayTypes = res;
      }
    }));

    this.isLoading = true;
    this.gatewaysBll.loadAssets();

    this.NetworkId = this.VMNetworkId;
    this.GatewayId = this.VMGatewayId;
    this.gatewayCode = this.VMGatewayCode;
    this.gatewayType = this.VMGatewayType;
    this.Note = this.noteName;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.gateway);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    focusElement('focusField');
  }

  uploadFile(event: any): void {
    this.url = event.target.files[0];
    this.fileName = this.url.name;

    if (event.target.files[0].type === 'text/csv' || event.target.files[0].name.endsWith('.csv')) {
      this.csvError = false
    } else {
      this.csvError = true
    }

    var reader = new FileReader();
    reader.readAsDataURL(event.target.files[0]);
  }

  onUploadGateway() {
    this.busy = true;
    const formData = new FormData();
    formData.append('gatewayType', this.gatewayType);
    formData.append('file', this.url);

    let url: string = `gateway/bulk-upload`

    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.busy = false;
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Gateways Uploaded Successfully.', panelClass: 'success' });
            this.dialogRef.close(true)
          }
        },
        error: (error: any) => {
          switch (error.error.statusCode) {
            case 400:
              this.toast.showSnackbar({ message: error.error?.message, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'uploadSub');

  }

  onSave(): void {
    this.busy = true;
    const url = 'gateway/create';
    const formData = new FormData();
    this.gatewayCode = this.gatewayCode || '';
    formData.append('NetworkId', this.NetworkId);
    formData.append('GatewayId', this.GatewayId);
    formData.append('gatewayCode', this.gatewayCode);
    formData.append('gatewayType', this.gatewayType);
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow ? 'Updated successfully' : `Gateway Id '${this.GatewayId}' created`;
          this.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();

          if (!this.isExternal) {
            this.router.navigate(['/gateways/edit-gateway', this.GatewayId]);
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'saveGatewaySub');
  }

  onSaveNote(): void {
    this.busy = true;
    let url = 'gateway-note/create';
    const formData = new FormData();
    formData.append('GatewayId', this.VMGatewayId);
    formData.append('note', this.Note);
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = 'Gateway Note Created Successfully';
          this.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'saveGatewaySub');
  }

  onUpdateNote(): void {
    this.busy = true;
    let url = 'gateway-note/update';
    const formData = new FormData();
    formData.append('id', this.noteId);
    formData.append('GatewayId', this.VMGatewayId);
    formData.append('note', this.Note);
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = 'Gateway Note Updated Successfully';
          this.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'saveGatewaySub');
  }
}
