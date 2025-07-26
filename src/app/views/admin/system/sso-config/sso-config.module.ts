import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule } from '@ionic/angular';
import { SSOConfigPageRoutingModule } from './sso-config-routing.module';
import { SSOConfigPage } from './sso-config.page';

@NgModule({
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule,
    SSOConfigPageRoutingModule
  ],
  declarations: [SSOConfigPage]
})
export class SSOConfigPageModule { }
