import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { AuthImageComponent } from './auth-image.component';

@NgModule({
    imports: [CommonModule],
    declarations: [AuthImageComponent],
    exports: [AuthImageComponent]
})
export class AuthImageModule { }
