import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ColorComponent } from './color.component';
import { ColorPickerDirective } from 'ngx-color-picker';

@NgModule({
    imports: [
        CommonModule,
        MatButtonModule,
        MatFormFieldModule,
        ColorPickerDirective
    ],
    declarations: [ColorComponent],
    exports: [ColorComponent]
})
export class ColorModule { }
