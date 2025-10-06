import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { GeneralAdmissionPage } from './general-admission.page';
import { DatePickerPageModule } from '../../modals/date-picker/date-picker.module';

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
