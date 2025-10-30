import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { BookingAreaDetailsComponent } from './booking-heat-map-area/booking-area-details.component';
import { BookingHeapMapRoutingModule } from './booking-heatmap-routing.module';
import { BookingHeatMapPage } from './booking-heatmap.page';

@NgModule({
  declarations: [
    BookingAreaDetailsComponent,
    BookingHeatMapPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatSelectModule,
    MatTableModule,
    SingleSelectComponent,
    MultiSelectComponent,
    MatDateRangeModule,
    BookingHeapMapRoutingModule
  ]
})
export class BookingHeatMapPageModule { }
