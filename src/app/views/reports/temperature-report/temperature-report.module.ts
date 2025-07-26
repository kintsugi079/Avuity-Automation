import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { TemperatureReportPageRoutingModule } from './temperature-report-routing.module';
import { TemperatureReportPage } from './temperature-report.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatTableModule,
    NgxDaterangepickerMd.forRoot(),
    TemperatureReportPageRoutingModule
  ],
  declarations: [TemperatureReportPage]
})
export class TemperatureReportPageModule { }
