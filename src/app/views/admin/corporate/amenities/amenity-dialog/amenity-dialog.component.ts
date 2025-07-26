import { HttpStatusCode } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { focusElement, isNullOrWhitespace } from '../../../../../utils/utils';
import { AmenityVM } from '../amenities.model';

interface DialogData {
  amenity: AmenityVM;
  flow: 'view' | 'edit' | 'create';
}

@Component({
  standalone: false,
  selector: 'app-amenity-dialog',
  templateUrl: './amenity-dialog.component.html',
  styleUrls: ['./amenity-dialog.component.scss']
})
export class AmenityDialogComponent extends Base implements OnInit {

  busy: boolean;

  name: string;

  description: string;

  url: any;

  csvError: boolean;

  fileName: any;

  get amenity(): AmenityVM {
    return this.data.amenity;
  }

  get amenityId(): string {
    return this.amenity.id;
  }

  get amenityName(): string {
    return this.amenity.name;
  }

  get amenityDesc(): string {
    return this.amenity.description;
  }

  get flow(): string {
    return this.data.flow;
  }

  get isViewOnly(): boolean {
    return !this.isEditFlow && !this.isCreationFlow && !this.isUploadFlow;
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

  get title(): string {
    const txt = 'Amenity';
    if (this.isViewOnly) {
      return `${txt} - ${this.amenityName}`;
    } else if (this.isUploadFlow) {
      return 'Bulk Amenities Upload';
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
    return this.amenityName != this.name || this.amenityDesc != this.description;
  }

  constructor(
    private dialogRef: MatDialogRef<AmenityDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.name = this.amenity.name;
    this.description = this.amenity.description;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.amenity);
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

  onUploadAmenity() {
    this.busy = true;
    const formData = new FormData();
    formData.append('file', this.url);

    let url: string = `amenity/amenity-upload`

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
            this.toast.showSnackbar({ message: 'Amenities Uploaded Successfully.', panelClass: 'success' });
            this.dialogRef.close(true)
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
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
    let url = 'amenity/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'amenity/update';
      formData.append('AmenityId', `${this.amenityId}`);
    }
    formData.append('Name', this.name);
    if (!isNullOrWhitespace(this.description)) {
      formData.append('Description', this.description);
    }
    this.addSubscription(this.api.post(url, formData)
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
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'saveAmenitySub');
  }

}
