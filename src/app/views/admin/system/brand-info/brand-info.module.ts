import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { IonicModule } from '@ionic/angular';
import { ColorComponent } from '../../../../views/shared/fields/color/color.component';
import { ImgFileComponent } from '../../../../views/shared/fields/img-file/img-file.component';
import { BrandInfoPageRoutingModule } from './brand-info-routing.module';
import { BrandInfoPage } from './brand-info.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatFormFieldModule,
    ColorComponent,
    ImgFileComponent,
    BrandInfoPageRoutingModule
  ],
  declarations: [BrandInfoPage]
})
export class BrandInfoPageModule { }
