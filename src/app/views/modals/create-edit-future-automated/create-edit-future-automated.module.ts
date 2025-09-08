import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { CreateEditFAPage } from './create-edit-future-automated.page';
import { CreateEditFABll } from './create-edit-future-automated.bll';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatFormFieldModule,
    MatInputModule,
    TranslateModule
  ],
  declarations: [CreateEditFAPage],
  providers: [CreateEditFABll]
})
export class CreateEditFAPageModule { }
