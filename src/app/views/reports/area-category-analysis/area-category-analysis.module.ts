import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../directives/directives.module';
import { BarChartComponent } from '../../../views/shared/charts/bar-chart/bar-chart.component';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatDateRangeModule } from '../../../views/shared/fields/material/date-range/date-range.module';
import { MatTimeRangeComponent } from '../../../views/shared/fields/material/time-range/time-range.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { WeekdaysComponent } from '../../../views/shared/fields/weekdays/weekdays.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { RoutingModule } from './area-category-analysis-routing.module';
import { AreaCategoryAnalysisPage } from './area-category-analysis.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AreaCategoryAnalysisPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    MatTimeRangeComponent,
    MatDateRangeModule,
    WeekdaysComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    NoDataFoundComponent,
    DirectivesModule,
    BarChartComponent,
    PagerComponent,
    RoutingModule
  ]
})
export class AreaCategoryAnalysisPageModule { }
