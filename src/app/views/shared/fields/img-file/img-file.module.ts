import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { AuthImageModule } from '../../auth-image/auth-image.module';
import { ImgFileComponent } from './img-file.component';

@NgModule({
    imports: [
        CommonModule,
        MatButtonModule,
        MatFormFieldModule,
        MatIconModule,
        AuthImageModule
    ],
    declarations: [ImgFileComponent],
    exports: [ImgFileComponent]
})
export class ImageFileModule { }
