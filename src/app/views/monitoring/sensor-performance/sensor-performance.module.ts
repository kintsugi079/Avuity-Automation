import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatTimeRangeComponent } from '../../../views/shared/fields/material/time-range/time-range.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { SensorPerformanceRoutingModule } from './sensor-performance-routing.module';
import { SensorPerformancePage } from './sensor-performance.page';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';

@NgModule({
  declarations: [
    SensorPerformancePage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    PagerComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    NoDataFoundComponent,
    MatTimeRangeComponent,
    MatDateRangeModule,
    SensorPerformanceRoutingModule
  ]
})
export class SensorPerformanceModule { }
