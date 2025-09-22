import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { CommonModule } from '@angular/common';
import { Component, ElementRef, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { AcceptType } from '../../../../commons/accept-types';
import { Base } from '../../../../commons/base';
import {
  Dimension,
  FileSize,
  FileWrapper,
  IFile,
  ImageDimension,
  ImageFileValidation
} from '../../../../commons/file-wrap';
import { ToastService } from '../../../../services/toast/toast.service';
import { getFileNameWithoutExtension } from '../../../../utils/utils';
import { AuthImageComponent } from '../../auth-image/auth-image.component';

@Component({
  standalone: true,
  selector: 'img-file',
  templateUrl: './img-file.component.html',
  styleUrls: ['./img-file.component.scss'],
  imports: [
    CommonModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    AuthImageComponent
  ],
  host: {
    '[style.--box-width]': 'box.width',
    '[style.--box-height]': 'box.height'
  }
})
export class ImageFileComponent extends Base {

  @ViewChild('fileInput') fileInput!: ElementRef;

  @Output('load') load$ = new EventEmitter<IFile>();

  @Input() label?: string;

  @Input() control?: FormControl;

  @Input() src?: string; // initially given image data / url, normally from api

  @Input() validation: ImageFileValidation = {};

  @Input() accept: string = AcceptType.Image;

  @Input() box: Dimension = { width: '130px', height: '130px' }; // image preview bounding box

  @Input('disabled') set _disabled(value: any) {
    this.disabled = coerceBooleanProperty(value);
  }

  @Input('required') set _required(value: any) {
    this.required = coerceBooleanProperty(value);
  }

  @Input('readonly') set _readonly(value: any) {
    this.readonly = coerceBooleanProperty(value);
  }

  @Input('auth') set _auth(value: any) {
    this.auth = coerceBooleanProperty(value);
  }

  @Input('busy') set _busy(value: any) {
    this.busy = coerceBooleanProperty(value);
  }

  disabled: boolean;

  required: boolean;

  readonly: boolean;

  auth: boolean;

  busy: boolean;

  dropIndicator: boolean;

  private file: IFile;

  get size(): FileSize | undefined {
    return this.validation.size;
  }

  get dimension(): ImageDimension | undefined {
    return this.validation.dimension;
  }

  get minWidth(): number | undefined {
    return this.dimension?.min?.width as number;
  }

  get minHeight(): number | undefined {
    return this.dimension?.min?.height as number;
  }

  get maxWidth(): number | undefined {
    return this.dimension?.max?.width as number;
  }

  get maxHeight(): number | undefined {
    return this.dimension?.max?.height as number;
  }

  get minSize(): number | undefined {
    return this.size?.min;
  }

  get maxSize(): number | undefined {
    return this.size?.max;
  }

  get fileData(): string | null {
    return this.file?.data;
  }

  get fileName(): string | undefined {
    return this.file?.name;
  }

  get fileSrc(): string | undefined {
    return this.src || this.control?.value;
  }

  get image(): string | undefined {
    return this.fileData || this.fileSrc;
  }

  get hasData(): boolean {
    return !!this.fileData;
  }

  get showAuthImage(): boolean {
    return this.auth && this.image && this.image.startsWith('http');
  }

  constructor(private toast: ToastService) {
    super();
  }

  protected onDestroy(): void {
    if (this.file) {
      this.file.clear();
    }
    if (this.control) {
      this.control.setValue(null);
    }
    super.onDestroy();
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
    delete this.file;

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

      if (!this.dimension) {
        this.onLoad(file, data);
        return;
      }

      // Initiate the JavaScript Image object.
      const image = new Image();

      // Set the Base64 string return from FileReader as source.
      image.src = data;

      // Validate the file width and height.
      image.onload = () => {
        const width = image.width;
        const height = image.height;
        if (width > this.maxWidth || height > this.maxHeight) {
          this.failureMessage(`Maximum image size ${this.maxWidth} px by ${this.maxHeight} px`);
          return false;
        }
        if (width < this.minWidth || height < this.minHeight) {
          this.failureMessage(`Minimum image size ${this.minWidth} px by ${this.minHeight} px`);
          return false;
        }
        // Assign these after all validation done
        this.onLoad(file, data);
        return true;
      };
    };
  }

  private onLoad(file: IFile, data: string): void {
    file.data = data;
    this.file = file;
    this.updateControl(data);
    this.load$.emit(file);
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
    const types = this.accept ? this.accept.split(',') : [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (!types.includes(file.type)) {
        this.dropIndicator = false;
        this.failureMessage(`The file ${file.name} is not a valid type of file.`);
        return false;
      }

      if (this.validation.name) {
        const name = getFileNameWithoutExtension(file.name);
        const length = name.length;
        const minLength = this.validation.name?.min;
        const maxLength = this.validation.name?.max;
        if (minLength && length < minLength) {
          this.failureMessage(`File name should be at least ${minLength} characters long.`);
          return false;
        }
        if (maxLength && length > maxLength) {
          this.failureMessage(`File name should be at most ${maxLength} characters long.`);
          return false;
        }
      }

      if (this.size) {
        const minSize = this.minSize;
        const maxSize = this.maxSize;
        const fileSize = file.file.size / 1000; // converted to kilobyte (KB)
        if (maxSize && fileSize > maxSize) {
          this.failureMessage(`Maximum file size ${maxSize} kilobyte (KB)`);
          return false;
        }
        if (minSize && fileSize < minSize) {
          this.failureMessage(`Minimum file size ${minSize} kilobyte (KB)`);
          return false;
        }
      }
    }
    return true;
  }

  private failureMessage(message: string): void {
    this.toast.showSnackbar(message);
  }

  private updateControl(value: string): void {
    const control = this.control;
    if (control) {
      control.setValue(value);
      control.markAsDirty();
    }
  }

  add(event: any): void {
    this.addFiles(event);
  }

  clear(external?: boolean): void {
    if (this.readonly || !this.hasData) {
      return;
    }
    delete this.file;
    if (!external) {
      this.updateControl(null);
    }
    this.load$.emit(null);
  }

}
