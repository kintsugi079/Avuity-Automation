import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { MultiSelectModule } from '../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { BookingAreaDetailsComponent } from './booking-heat-map-area/booking-area-details.component';
import { BookingHeapMapRoutingModule } from './booking-heatmap-routing.module';
import { BookingHeatMapPage } from './booking-heatmap.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    BookingAreaDetailsComponent,
    BookingHeatMapPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    SingleSelectComponent,
    MultiSelectModule,
    NgxDaterangepickerMd.forRoot(),
    BookingHeapMapRoutingModule
  ]
})
export class BookingHeatMapPageModule { }
