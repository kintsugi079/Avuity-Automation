import { HttpStatusCode } from '@angular/common/http';
import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { finalize, take } from 'rxjs';
import { AcceptType } from '../../../../../commons/accept-types';
import { Base } from '../../../../../commons/base';
import { FileWrapper, IFile, ImageFileValidation } from '../../../../../commons/file-wrap';
import { ApiService } from '../../../../../services/api/api.service';
import { ToastService } from '../../../../../services/toast/toast.service';
import {
  getFileExtension,
  getFileNameWithoutExtension,
  isNullOrWhitespace
} from '../../../../../utils/utils';
import { AreaTypesBll } from '../area-types.bll';
import { AreaCategoryVM, AreaTypeVM } from '../area-types.model';

interface DialogData {
  type: AreaTypeVM;
  bll: AreaTypesBll;
  flow: 'view' | 'edit' | 'create';
}

@Component({
  standalone: false,
  selector: 'app-area-type-dialog',
  templateUrl: './area-type-dialog.component.html',
  styleUrls: ['./area-type-dialog.component.scss']
})
export class AreaTypeDialogComponent extends Base implements OnInit {

  @ViewChild('fileInput') fileInput: ElementRef;

  busy: boolean;

  category: string; // category id

  name: string;

  description: string;

  timeout: string;

  useInCapacity: any; // string || number;

  image: string;

  dropIndicator: boolean;

  acceptTypes: string = AcceptType.Image;

  readonly iconFileValidation: ImageFileValidation = {
    name: {},
    size: { max: 200 } // in KB
  };

  get maxSize(): number {
    return this.iconFileValidation.size?.max;
  }

  get type(): AreaTypeVM {
    return this.data.type;
  }

  get bll(): AreaTypesBll {
    return this.data.bll;
  }

  get areaCategories(): AreaCategoryVM[] {
    return this.bll.areaCategories;
  }

  get categoryId(): string {
    return this.type.categoryId;
  }

  get categoryDisplayName(): string {
    const category = this.areaCategories.find(x => x.id == this.categoryId);
    return category ? `${category.name} - ${category.description}` : '';
  }

  get areaTypeId(): string {
    return this.type.id;
  }

  get areaTypeName(): string {
    return this.type.name;
  }

  get areaTypeDesc(): string {
    return this.type.description;
  }

  get areaUseInCapacity(): string {
    return this.type.useInCapacity;
  }

  get useInCapacityPct(): string {
    return this.type.useInCapacityPct;
  }

  get yellowTimeout(): string {
    return this.type.timeout;
  }

  get areTypeImage(): string {
    return this.type.image;
  }

  get hasImage(): boolean {
    return !!this.image;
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
    const txt = 'Area Type';
    if (this.isViewOnly) {
      return `${txt} - ${this.areaTypeName}`;
    }
    return `${this.isCreationFlow ? 'Create' : 'Edit'} ${txt}`;
  }

  get canSave(): boolean {
    const canSave = !this.busy && this.valid;
    return this.isEditFlow ? (canSave && this.dirty) : canSave;
  }

  get valid(): boolean {
    return !isNullOrWhitespace(this.category)
      && !isNullOrWhitespace(this.name)
      && !isNullOrWhitespace(this.description);
  }

  get dirty(): boolean {
    return this.categoryId != this.category
      || this.areaTypeName != this.name
      || this.areaTypeDesc != this.description
      || this.areaUseInCapacity != this.useInCapacity
      || this.yellowTimeout != this.timeout
      || this.areTypeImage != this.image;
  }

  constructor(
    private dialogRef: MatDialogRef<AreaTypeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private toast: ToastService,
    private api: ApiService
  ) {
    super();
  }

  ngOnInit(): void {
    this.category = this.categoryId;
    this.name = this.areaTypeName;
    this.description = this.areaTypeDesc;
    this.timeout = this.yellowTimeout;
    this.useInCapacity = this.areaUseInCapacity;
    this.image = this.areTypeImage;
  }

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.type);
  }

  onEdit(): void {
    this.data.flow = 'edit';
  }

  onSave(): void {
    this.busy = true;
    let url = 'area-type/create';
    const formData = new FormData();
    if (this.isEditFlow) {
      url = 'area-type/update';
      formData.append('AreaTypeId', `${this.areaTypeId}`);
    }
    formData.append('areaTypeName', this.name);
    formData.append('AreaCategoryId', this.category);
    if (!isNullOrWhitespace(this.description)) {
      formData.append('areaTypeDesc', this.description);
    }
    if (this.timeout) {
      formData.append('timeout', String(this.timeout));
    }
    if (this.useInCapacity) {
      formData.append('useInCapacity', String(this.useInCapacity));
    }
    if (this.image) {
      formData.append('image', this.image);
    }
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.busy = false))
      .subscribe({
        next: () => {
          const message: string = this.isEditFlow ? 'Updated successfully' : `Area Type "${this.name}" created`;
          this.toast.showSnackbar({ message, panelClass: 'success' });
          this.close();
        },
        error: (error: any) => {
          switch (error.status) {
            case HttpStatusCode.BadRequest:
              this.toast.showSnackbar(error);
              break;
            default:
              const message: string = 'There was an issue connecting to server. Please try again.';
              this.toast.showSnackbar({ message, duration: 4000 });
              break;
          }
        }
      }), 'saveAreaTypeSub');
  }

  addFiles(event: any): void {
    this.stopEvent(event);
    this.clearFileInput();
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.click(event);
    }
  }

  // Clear the file input field to make sure the change event fire.
  private clearFileInput(): void {
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.value = '';
    }
  }

  // At the drag drop area
  // (dragover)="onDragOverFile($event)"
  onDragOverFile(event: any): void {
    this.dropIndicator = true;
    this.stopEvent(event);
  }

  // At the drag drop area
  // (dragleave)="onDragLeaveFile($event)"
  onDragLeaveFile(event: any): void {
    this.dropIndicator = false;
    this.stopEvent(event);
  }

  // At the drag drop area
  // (drop)="onDropFile($event)"
  onDropFile(event: DragEvent): void {
    event.preventDefault();
    this.dropIndicator = false;
    const array = Array.from(event.dataTransfer.files);
    this.attachFiles(array);
  }

  // At the file input element
  // (change)="selectFiles($event)"
  selectFiles(event: any): void {
    const files = Array.from(event.target.files) as File[];
    this.attachFiles(files);
  }

  private attachFiles(array: File[]): void {
    const files = array.map((x: File) => new FileWrapper(x));
    if (!this.shouldUpload(files)) {
      return;
    }
    // Hanlde single file only
    const file = files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file.file);
    reader.onload = () => {
      const data = reader.result as string;
      this.image = data;
    };
  }

  private shouldUpload(files: IFile[]): boolean {
    if (this.busy) {
      this.failureMessage('Please wait to complete running operation.');
      return false;
    }
    if (!files?.length) {
      return false;
    }
    if (!this.validateFiles(files)) {
      return false;
    }
    return true;
  }

  private validateFiles(files: IFile[]): boolean {
    const types = this.acceptTypes.split(',');
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const extension = getFileExtension(file.name);
      if (!types.includes(file.type) && !types.includes(extension)) {
        this.dropIndicator = false;
        this.failureMessage(`The file ${file.name} is not a valid type of file.`);
        return false;
      }

      const name = getFileNameWithoutExtension(file.name);
      const length = name.length;
      const min = this.iconFileValidation.name?.min;
      const max = this.iconFileValidation.name?.max;
      if (min && length < min) {
        this.failureMessage(`File name should be at least ${min} characters long.`);
        return false;
      }
      if (max && length > max) {
        this.failureMessage(`File name should be at most ${max} characters long.`);
        return false;
      }

      const maxSize = this.maxSize;
      const fileSize = file.file.size / 1000; // converted to kilobyte (KB)
      if (fileSize > maxSize) {
        this.failureMessage(`Maximum file size ${maxSize} kilobyte (KB)`);
        return false;
      }
    }
    return true;
  }

  private failureMessage(message: string): void {
    this.toast.showSnackbar(message);
  }

  addImage(event: any): void {
    this.addFiles(event);
  }

  clearImage(): void {
    delete this.image;
  }

}
