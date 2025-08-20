import { Component, Inject, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { ErrorStateMatcher } from '@angular/material/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Base } from '../../../../commons/base';
import { InstantError } from '../../../../utils/errors';
import { exists, Validators } from '../../../../utils/forms';
import { EditorService } from '../../services/editor.service';
import { Sanitizer } from '../../utils/sanitizer';

interface DialogData {
  newName?: string; // user input
  readonly editor: EditorService;
  readonly name?: string;
}

@Component({
  standalone: false,
  selector: 'rename-layout',
  templateUrl: './rename.component.html',
  styleUrls: ['./rename.component.scss'],
  providers: [
    {
      provide: ErrorStateMatcher,
      useClass: InstantError
    }
  ]
})
export class RenameComponent extends Base implements OnInit {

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

  get canSave(): boolean {
    return this.nameControl.valid && this.nameControl.dirty && this.newName != this.layoutName;
  }

  get layoutName(): string {
    return this.data.name;
  }

  get newName(): string {
    return (this.nameControl.value || '').trim();
  }

  constructor(
    private dialogRef: MatDialogRef<RenameComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    super();
  }

  ngOnInit(): void {
    this.nameControl = new FormControl(this.layoutName, [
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
        this.data.newName = value;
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
    const name = this.newName;
    this.editor.renameLayout(name, () => {
      this.data.newName = name;
      this.close();
    });
  }

}
