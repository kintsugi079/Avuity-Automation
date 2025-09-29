import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { NoDataFoundModule } from '../../../views/shared/fallback/no-data-found/no-data-found.module';
import { MultiSelectModule } from '../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectModule } from '../../../views/shared/fields/single-select/single-select.module';
import { PagerModule } from '../../../views/shared/pager/pager.module';
import { MatTimeRangeModule } from '../../../views/shared/fields/material/time-range/time-range.module';
import { MaterialModule } from './material.module';
import { SensorPerformanceRoutingModule } from './sensor-performance-routing.module';
import { SensorPerformancePage } from './sensor-performance.page';

@NgModule({
  declarations: [
    SensorPerformancePage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    PagerModule,
    SingleSelectModule,
    MultiSelectModule,
    NoDataFoundModule,
    MatTimeRangeModule,
    NgxDaterangepickerMd.forRoot(),
    SensorPerformanceRoutingModule
  ]
})
export class SensorPerformanceModule { }
