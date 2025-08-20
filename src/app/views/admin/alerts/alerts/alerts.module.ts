import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatDateRangeModule } from '../../../../views/shared/fields/material/date-range/date-range.module';
import { MatMultiSelectComponent } from '../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectComponent } from '../../../../views/shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../../../views/shared/fields/material/single-select/single-select.component';
import { MatTimeRangeComponent } from '../../../../views/shared/fields/material/time-range/time-range.component';
import { WeekdaysComponent } from '../../../../views/shared/fields/weekdays/weekdays.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { AlertDialogComponent } from './alert-dialog/alert-dialog.component';
import { AlertsRoutingModule } from './alerts-routing.module';
import { AlertsPage } from './alerts.page';
import { MaterialModule } from './material.module';
import { ViewAlertInstancesComponent } from './view-alert-instances/view-alert-instances.component';
import { ViewAlertComponent } from './view-alert/view-alert.component';
import { ViewSurveyComponent } from './view-survey/view-survey.component';

@NgModule({
  declarations: [
    AlertDialogComponent,
    ViewAlertComponent,
    ViewSurveyComponent,
    ViewAlertInstancesComponent,
    AlertsPage
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    MatSingleSelectComponent,
    MatMultiSelectComponent,
    MatSearchSelectComponent,
    MatDateRangeModule,
    MatTimeRangeComponent,
    WeekdaysComponent,
    PagerComponent,
    DeleteConfirmationComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    AlertsRoutingModule
  ]
})
export class AlertsModule { }
