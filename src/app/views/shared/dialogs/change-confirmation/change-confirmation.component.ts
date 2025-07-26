import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

export enum Result {
  Discard = 1,
  KeepEditing = 2,
  Save = 3
}

export interface DialogData {
  title?: string;
  question?: string;
  warning?: string;
  discardButtonText?: string;
  keepEditingButtonText?: string;
  saveChangesButtonText?: string;
  textAlign?: 'center' | 'left';
}

@Component({
  selector: 'change-confirmation',
  templateUrl: './change-confirmation.component.html',
  styleUrls: ['./change-confirmation.component.scss'],
  imports: [
    CommonModule,
    MatButtonModule,
    MatDialogModule
]
})
export class ChangeConfirmationComponent {

  data: DialogData;

  get textAlign(): string {
    return this.data.textAlign || 'left';
  }

  constructor(private dialogRef: MatDialogRef<ChangeConfirmationComponent>, @Inject(MAT_DIALOG_DATA) data: DialogData) {
    this.data = data ? data : {
      title: 'Unsaved Changes',
      question: 'Are you sure you want to move from this window?',
      warning: 'All your changes will be discarded.',
      discardButtonText: 'Yes, discard',
      keepEditingButtonText: 'No, keep editing',
      saveChangesButtonText: 'Save changes',
      textAlign: 'center'
    };
  }

  discard(): void {
    this.dialogRef.close(Result.Discard);
  }

  keepEditing(): void {
    this.dialogRef.close(Result.KeepEditing);
  }

  saveChanges(): void {
    this.dialogRef.close(Result.Save);
  }

}
