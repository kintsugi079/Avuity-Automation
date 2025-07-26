import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { MultiSelectComponent } from '../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectModule } from '../../../../views/shared/fields/material/search-select/search-select.module';
import { MatSingleSelectModule } from '../../../../views/shared/fields/material/single-select/single-select.module';
import { MultiSelectModule } from '../../../../views/shared/fields/multi-select/multi-select.module';
import { WeekdaysComponent } from '../../../../views/shared/fields/weekdays/weekdays.component';
import { PagerModule } from '../../../../views/shared/pager/pager.module';
import { AlertsRoutingModule } from './alerts-routing.module';
import { AlertsPage } from './alerts.page';
import { MaterialModule } from './material.module';
import { ViewAlertInstancesComponent } from './view-alert-instances/view-alert-instances.component';
import { ViewAlertComponent } from './view-alert/view-alert.component';
import { ViewSurveyComponent } from './view-survey/view-survey.component';
import { MatDateRangeModule } from 'src/app/views/shared/fields/material/date-range/date-range.module';
import { NoDataFoundComponent } from 'src/app/views/shared/fallback/no-data-found/no-data-found.component';

@NgModule({
  declarations: [
    ViewAlertComponent,
    ViewSurveyComponent,
    ViewAlertInstancesComponent,
    AlertsPage
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    PagerModule,
    MaterialModule,
    MatDateRangeModule,
    WeekdaysComponent,
    MatSingleSelectModule,
    MultiSelectComponent,
    MatSearchSelectModule,
    MultiSelectModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    NoDataFoundComponent,
    AlertsRoutingModule
  ]
})
export class AlertsModule { }
