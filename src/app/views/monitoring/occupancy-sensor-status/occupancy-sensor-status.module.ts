import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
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
    SingleSelectComponent,
    MultiSelectComponent,
    NoDataFoundComponent,
    NgxDaterangepickerMd.forRoot(),
    OccupancySensorStatusRoutingModule
  ]
})
export class OccupancySensorStatusModule { }
