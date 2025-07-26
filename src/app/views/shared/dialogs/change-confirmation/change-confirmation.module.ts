import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { ChangeConfirmationComponent } from './change-confirmation.component';

@NgModule({
    imports: [
        CommonModule,
        MatButtonModule,
        MatDialogModule,
        ChangeConfirmationComponent
    ],
    declarations: [],
    exports: [ChangeConfirmationComponent]
})
export class ChangeConfirmationModule { }
