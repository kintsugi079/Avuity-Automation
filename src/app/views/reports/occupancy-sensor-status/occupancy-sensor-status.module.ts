import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectModule } from '../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectModule } from '../../../views/shared/fields/single-select/single-select.module';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { MaterialModule } from './material.module';
import { OccupancySensorStatusRoutingModule } from './occupancy-sensor-status-routing.module';
import { OccupancySensorStatusPage } from './occupancy-sensor-status.page';

@NgModule({
  declarations: [
    OccupancySensorStatusPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    PagerComponent,
    SingleSelectModule,
    MultiSelectModule,
    NoDataFoundComponent,
    NgxDaterangepickerMd.forRoot(),
    OccupancySensorStatusRoutingModule
  ]
})
export class OccupancySensorStatusModule { }
