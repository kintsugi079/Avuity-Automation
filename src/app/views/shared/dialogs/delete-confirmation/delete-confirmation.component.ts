import { CommonModule } from '@angular/common';
import { Component, Inject } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';

export interface IDeleteDialogModel {
    title?: string;
    question?: string;
    message?: string;
    positiveButtonText?: string;
    negativeButtonText?: string;
}

@Component({
    standalone: true,
    selector: 'delete-confirmation',
    templateUrl: './delete-confirmation.component.html',
    styleUrls: ['./delete-confirmation.component.scss'],
    imports: [
        CommonModule,
        MatButtonModule,
        MatDialogModule
    ]
})
export class DeleteConfirmationComponent {

    data: IDeleteDialogModel;

    constructor(
        protected dialogRef: MatDialogRef<DeleteConfirmationComponent>,
        @Inject(MAT_DIALOG_DATA) data: IDeleteDialogModel
    ) {
        this.data = data ? data : {
            title: 'Delete', // 'Dialog.DeleteTitle'
            question: 'Are you sure you want to delete this item?', // 'Dialog.DeleteQuestion',
            message: 'Once it is deleted it can not be restored.', //'Dialog.DeleteWarning',
            positiveButtonText: 'Yes', // 'Dialog.Yes',
            negativeButtonText: 'No' // 'Dialog.No'
        };
    }

    confirmSelection(result: boolean): void {
        this.dialogRef.close(result);
    }

}
