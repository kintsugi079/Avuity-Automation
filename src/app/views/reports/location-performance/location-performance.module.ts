import { GoogleMapsModule } from '@angular/google-maps';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatChipsModule } from '@angular/material/chips';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { MatTimeRangeComponent } from '../../shared/fields/material/time-range/time-range.component';
import { WeekdaysComponent } from '../../shared/fields/weekdays/weekdays.component';
import { LocationPerformancePageRoutingModule } from './location-performance-routing.module';
import { LocationPerformancePage } from './location-performance.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    GoogleMapsModule,
    // Material
    MatButtonModule,
    MatButtonToggleModule,
    MatChipsModule,
    MatIconModule,
    MatGridListModule,
    MatSelectModule,
    // Material
    MatTimeRangeComponent,
    MatDateRangeModule,
    WeekdaysComponent,
    NgxDaterangepickerMd.forRoot(),
    LocationPerformancePageRoutingModule
  ],
  declarations: [LocationPerformancePage]
})
export class LocationPerformancePageModule { }
