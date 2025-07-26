import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { SelectLanguageModule } from '../../modals/select-language/select-language.module';
import { OrganizationPageRoutingModule } from './organization-routing.module';
import { OrganizationPage } from './organization.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    SelectLanguageModule,
    TranslateModule,
    OrganizationPageRoutingModule
  ],
  declarations: [OrganizationPage]
})
export class OrganizationPageModule { }
