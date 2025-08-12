import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatSingleSelectComponent } from '../../../../views/shared/fields/material/single-select/single-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { MaterialModule } from './material.module';
import { SystemParamDialogComponent } from './system-param-dialog/system-param-dialog.component';
import { SystemParamsRoutingModule } from './system-params-routing.module';
import { SystemParamsPage } from './system-params.page';
import { ViewSystemParamComponent } from './view-system-param/view-system-param.component';

@NgModule({
  declarations: [
    SystemParamDialogComponent,
    ViewSystemParamComponent,
    SystemParamsPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerComponent,
    MaterialModule,
    MatSingleSelectComponent,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    SystemParamsRoutingModule
  ]
})
export class SystemParamsModule { }
