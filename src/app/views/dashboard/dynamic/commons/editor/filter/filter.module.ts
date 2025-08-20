import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDateRangeModule } from '../../../../../../views/shared/fields/material/date-range/date-range.module';
import { MatMultiSelectComponent } from '../../../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSingleSelectComponent } from '../../../../../../views/shared/fields/material/single-select/single-select.component';
import { MatTimeRangeComponent } from '../../../../../../views/shared/fields/material/time-range/time-range.component';
import { WeekdaysComponent } from '../../../../../../views/shared/fields/weekdays/weekdays.component';
import { FilterComponent } from './filter.component';

@NgModule({
  declarations: [FilterComponent],
  exports: [FilterComponent],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
    MatSingleSelectComponent,
    MatMultiSelectComponent,
    MatDateRangeModule,
    MatTimeRangeComponent,
    WeekdaysComponent
  ]
})
export class FilterModule { }
