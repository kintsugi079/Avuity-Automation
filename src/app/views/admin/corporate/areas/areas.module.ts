import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { DeleteConfirmationModule } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectModule } from '../../../../views/shared/fields/multi-select/multi-select.module';
import { PagerModule } from '../../../../views/shared/pager/pager.module';
import { AreaDialogModule } from './area-dialog/area-dialog.module';
import { AreasRoutingModule } from './areas-routing.module';
import { AreasPage } from './areas.page';
import { MaterialModule } from './material.module';
import { ViewAreaComponent } from './view-area/view-area.component';

@NgModule({
  declarations: [
    ViewAreaComponent,
    AreasPage
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    PagerModule,
    MaterialModule,
    AreaDialogModule,
    MultiSelectModule,
    NoDataFoundComponent,
    DeleteConfirmationModule,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    AreasRoutingModule
  ]
})
export class AreasModule { }
