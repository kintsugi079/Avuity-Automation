import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { MatTimeRangeComponent } from '../../../views/shared/fields/material/time-range/time-range.component';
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
    PagerComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    NoDataFoundComponent,
    MatTimeRangeComponent,
    NgxDaterangepickerMd.forRoot(),
    SensorPerformanceRoutingModule
  ]
})
export class SensorPerformanceModule { }
