import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { FilterPipeModule } from '../../../../../pipes/filter/filter.pipe.module';
import { HighlightPipeModule } from '../../../../../pipes/highlight/highlight.pipe.module';
import { ModalPanelModule } from '../../../../modals/modal-panel/modal-panel.module';
import { PagerModule } from '../../../../../views/shared/pager/pager.module';
import { MaterialModule } from '../material.module';
import { UserLogsPageRoutingModule } from './user-logs-routing.module';
import { UserLogsPage } from './user-logs.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerModule,
    MaterialModule,
    ModalPanelModule,
    PagerModule,
    FilterPipeModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    UserLogsPageRoutingModule
  ],
  declarations: [UserLogsPage]
})
export class UserLogsPageModule { }
