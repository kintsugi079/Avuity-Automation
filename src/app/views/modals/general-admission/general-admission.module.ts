import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { DatePickerPageModule } from '../date-picker/date-picker.module';
import { GeneralAdmissionPage } from './general-admission.page';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    DatePickerPageModule,
    TranslateModule
  ],
  declarations: [GeneralAdmissionPage]
})
export class GeneralAdmissionPageModule { }
