import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { BookingAnalysisPageRoutingModule } from './booking-analysis-routing.module';
import { BookingAnalysisPage } from './booking-analysis.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    BookingAnalysisPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    ReactiveFormsModule,
    NgxDaterangepickerMd.forRoot(),
    BookingAnalysisPageRoutingModule
  ]
})
export class BookingAnalysisPageModule { }
