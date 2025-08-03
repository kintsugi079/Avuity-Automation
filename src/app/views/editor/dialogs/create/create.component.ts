import { Component, Inject, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { BaseMoment } from '../../../../commons/base.moment';
import { exists, Validators } from '../../../../utils/forms';
import { ILayout as Layout } from '../../../../views/dashboard/dynamic/models/layout';
import { EditorService } from '../../services/editor.service';
import { Sanitizer } from '../../utils/sanitizer';
import { CommonModule } from '@angular/common';

interface DialogData {
  name?: string; // user input
  readonly editor: EditorService;
  readonly clone?: boolean;
}

@Component({
  standalone: false,
  selector: 'create-layout',
  templateUrl: './create.component.html',
  styleUrls: ['./create.component.scss']
})
export class CreateComponent extends BaseMoment implements OnInit {

  nameControl: FormControl;

  private sanitizer = new Sanitizer();

  get lowsercase(): boolean {
    return this.sanitizer.lowsercase;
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

  get clone(): boolean {
    return this.data.clone;
  }

  get layout(): Layout {
    return this.editor.layout;
  }

  get canSave(): boolean {
    return this.nameControl.valid;
  }

  get layoutName(): string {
    return (this.nameControl.value || '').trim();
  }

  get newName(): string {
    if (this.clone) {
      const time = this.moment().format('YYYY-MM-DD');
      return `${this.layout.name}-copy-${time}`
    }
    return '';
  }

  constructor(
    private dialogRef: MatDialogRef<CreateComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    super();
  }

  ngOnInit(): void {
    this.nameControl = new FormControl(this.newName, [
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

  cancel(): void {
    this.dialogRef.close();
  }

  close(): void {
    this.dialogRef.close(this.data);
  }

  onSave(): void {
    if (!this.canSave) {
      return;
    }
    const name = this.layoutName;
    const input = { name };
    let layout: Layout;
    if (this.clone) {
      layout = Object.assign(input, { data: this.layout.data });
    } else {
      layout = input;
    }
    this.editor.saveLayout(layout, () => {
      this.data.name = name;
      this.close();
    });
  }

}
