import { HttpStatusCode } from '@angular/common/http';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { Base } from '../../../../../commons/base';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import { isNullOrWhitespace } from '../../../../../utils/utils';
import { AreaCategoryVM } from '../area-categories.model';

interface DialogData {
  category: AreaCategoryVM;
  flow: 'view' | 'edit' | 'create';
}

@Component({
  standalone: false,
  selector: 'app-area-category-dialog',
  templateUrl: './area-category-dialog.component.html',
  styleUrls: ['./area-category-dialog.component.scss']
})
export class AreaCategoryDialogComponent extends Base implements OnInit {

  busy: boolean;

  name: string;

  description: string;

  get category(): AreaCategoryVM {
    return this.data.category;
  }

  get categoryId(): string {
    return this.category.id;
  }

  get categoryName(): string {
    return this.category.name;
  }

  get categoryDesc(): string {
    return this.category.description;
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
    const txt = 'Area Category';
    if (this.isViewOnly) {
      return `${txt} - ${this.categoryName}`;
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
    return this.categoryName != this.name || this.categoryDesc != this.description;
  }

  constructor(
    private dialogRef: MatDialogRef<AreaCategoryDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.name = this.category.name;
    this.description = this.category.description;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.category);
  }

  onEdit(): void {
    this.data.flow = 'edit';
    const to = setTimeout(() => {
      if (this.isDestroyed) {
        return;
      }
      clearTimeout(to);
      const field = document.getElementById('nameField');
      if (field) {
        field.focus({ preventScroll: true });
      }
    });
  }

  onSave(): void {
    this.busy = true;
    let url = 'area-category/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'area-category/update';
      formData.append('AreaCategoryId', `${this.categoryId}`);
    }
    formData.append('categoryName', this.name);
    if (!isNullOrWhitespace(this.description)) {
      formData.append('categoryDesc', this.description);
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
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.');
              break;
          }
        }
      }), 'saveCategorySub');
  }

}
