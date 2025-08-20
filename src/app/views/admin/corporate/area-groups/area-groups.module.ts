import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatMultiSelectComponent } from '../../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSingleSelectComponent } from '../../../../views/shared/fields/material/single-select/single-select.component';
import { MultiSelectComponent } from '../../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../../views/shared/fields/single-select/single-select.component';
import { WeekdaysComponent } from '../../../../views/shared/fields/weekdays/weekdays.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { AreaGroupDialogComponent } from './area-group-dialog/area-group-dialog.component';
import { AreaGroupsRoutingModule } from './area-groups-routing.module';
import { AreaGroupsPage } from './area-groups.page';
import { MaterialModule } from './material.module';
import { ViewAreaGroupComponent } from './view-area-group/view-area-group.component';

@NgModule({
  declarations: [
    AreaGroupDialogComponent,
    ViewAreaGroupComponent,
    AreaGroupsPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    NoDataFoundComponent,
    PagerComponent,
    MaterialModule,
    WeekdaysComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    MatSingleSelectComponent,
    MatMultiSelectComponent,
    DeleteConfirmationComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    AreaGroupsRoutingModule
  ]
})
export class AreaGroupsModule { }
