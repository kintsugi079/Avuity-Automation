import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule } from '@ionic/angular';
import { SingleSelectComponent } from './single-select.component';

@NgModule({
    imports: [
        CommonModule,
        IonicModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule
    ],
    declarations: [SingleSelectComponent],
    exports: [SingleSelectComponent]
})
export class SingleSelectModule { }
