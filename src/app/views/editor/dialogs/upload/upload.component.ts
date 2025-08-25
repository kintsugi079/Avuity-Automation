import { Component, ElementRef, Inject, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Base } from '../../../../commons/base';
import { InstantError } from '../../../../utils/errors';
import { exists, Validators } from '../../../../utils/forms';
import { focusElement, getFileNameWithoutExtension } from '../../../../utils/utils';
import { createView } from '../../../../views/dashboard/dynamic/models/factory';
import { ILayout as Layout } from '../../../../views/dashboard/dynamic/models/layout';
import { EditorService } from '../../services/editor.service';
import { Sanitizer } from '../../utils/sanitizer';

class DialogData {
  file: string; // attached file name
  name: string; // form value i.e. attached file name or user input
  layout: Layout; // file content
  readonly editor: EditorService;
}

@Component({
  standalone: false,
  selector: 'upload',
  templateUrl: './upload.component.html',
  styleUrls: ['./upload.component.scss'],
  providers: [
    {
      provide: ErrorStateMatcher,
      useClass: InstantError
    }
  ]
})
export class UploadComponent extends Base {

  @ViewChild('fileInput') fileInput!: ElementRef;

  @ViewChild('input') nameInput!: ElementRef;

  nameControl: FormControl;

  errorSummary: string;

  private sanitizer = new Sanitizer();

  get lowsercase(): boolean {
    return this.sanitizer.lowsercase;
  }

  get file(): string {
    return this.data.file;
  }

  get editor(): EditorService {
    return this.data.editor;
  }

  get minLength(): number {
    return this.editor.minLength;
  }

  get maxLength(): number {
    return this.editor.maxLength;
  }

  get canUpload(): boolean {
    return this.nameControl.valid && this.nameControl.dirty && !!this.data.layout;
  }

  constructor(
    private dialogRef: MatDialogRef<UploadComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    super();
  }

  ngOnInit(): void {
    this.nameControl = new FormControl('', [
      Validators.required,
      Validators.minLength(this.minLength),
      Validators.maxLength(this.maxLength),
      Validators.duplicate(x => exists(this.editor.layouts, x))
    ]);
    this.addNameChangeListener();
  }

  private addNameChangeListener(): void {
    this.addSubscription(this.nameControl.valueChanges.subscribe(value => {
      const sanitizedValue = this.sanitizer.sanitize(value);
      if (value !== sanitizedValue) {
        this.nameControl.setValue(sanitizedValue);
      } else {
        this.data.name = value;
      }
    }));
  }

  hasError(errorCode: string): boolean {
    return this.nameControl.hasError(errorCode);
  }

  clearField(): void {
    this.nameControl.setValue('');
  }

  addFiles(event: any): void {
    this.stopEvent(event);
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

  onFileSelect(event: any): void {
    delete this.errorSummary;
    this.nameControl.reset(); // reset name field
    delete this.data.layout;  // reset file content
    const files = event.target.files as File[];
    if (files.length > 0) {
      const file = files[0];
      this.data.file = file.name;
      const name = getFileNameWithoutExtension(file.name);
      this.nameControl.setValue(name);
      this.nameControl.markAsDirty();
      // this.nameControl.markAsTouched();
      this.nameControl.updateValueAndValidity();
      this.readFile(file);
    }
    this.focusField();
  }

  private readFile(file: File): void {
    const reader = new FileReader();
    reader.readAsText(file);
    reader.onload = () => {
      const json = reader.result;
      this.validate(json);
    }
  }

  private validate(json: any): void {
    try {
      this.clearFileInput();
      const content = JSON.parse(json);
      const name = content.Name;
      const data = createView(content.Data);
      const layout: Layout = { name, data };
      this.data.layout = layout;
    } catch (_) {
      this.errorSummary = 'Invalid layout file';
    }
  }

  private focusField(): void {
    focusElement(this.nameInput.nativeElement);
  }

  upload(): void {
    if (!this.canUpload) {
      return;
    }
    this.dialogRef.close(this.data);
  }

}
