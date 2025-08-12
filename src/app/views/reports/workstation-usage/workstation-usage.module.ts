import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../directives/directives.module';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatDateRangeModule } from '../../../views/shared/fields/material/date-range/date-range.module';
import { MatMixMultiSelectComponent } from '../../../views/shared/fields/material/mix-multi-select/mix-multi-select.component';
import { MatSingleSelectComponent } from '../../../views/shared/fields/material/single-select/single-select.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { WeekdaysComponent } from '../../../views/shared/fields/weekdays/weekdays.component';
import { AreaDetailsComponent } from './area-details/area-details.component';
import { MaterialModule } from './material.module';
import { RoutingModule } from './workstation-usage-routing.module';
import { WorkstationUsagePage } from './workstation-usage.page';

import 'ol/ol.css';

@NgModule({
  declarations: [
    AreaDetailsComponent,
    WorkstationUsagePage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    MatDateRangeModule,
    SingleSelectComponent,
    MultiSelectComponent,
    WeekdaysComponent,
    MatSingleSelectComponent,
    MatMixMultiSelectComponent,
    NoDataFoundComponent,
    DirectivesModule,
    RoutingModule
  ]
})
export class WorkstationUsagePageModule { }
