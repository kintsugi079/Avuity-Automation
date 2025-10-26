import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { BookingAnalysisPageRoutingModule } from './booking-analysis-routing.module';
import { BookingAnalysisPage } from './booking-analysis.page';

@NgModule({
  declarations: [
    BookingAnalysisPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatPaginatorModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    ReactiveFormsModule,
    NgxDaterangepickerMd.forRoot(),
    BookingAnalysisPageRoutingModule
  ]
})
export class BookingAnalysisPageModule { }
