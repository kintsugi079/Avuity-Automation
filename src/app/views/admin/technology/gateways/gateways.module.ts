import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { DeleteConfirmationModule } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.module';
import { MultiSelectModule } from '../../../../views/shared/fields/multi-select/multi-select.module';
import { PagerModule } from '../../../../views/shared/pager/pager.module';
import { GatewayDialogModule } from './gateway-dialog/gateway-dialog.module';
import { GatewaysPageRoutingModule } from './gateways-routing.module';
import { GatewaysPage } from './gateways.page';
import { MaterialModule } from './material.module';
import { NoDataFoundComponent } from 'src/app/views/shared/fallback/no-data-found/no-data-found.component';

@NgModule({
  providers: [DatePipe],
  declarations: [
    GatewaysPage
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    MultiSelectModule,
    PagerModule,
    GatewayDialogModule,
    DeleteConfirmationModule,
    NoDataFoundComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    GatewaysPageRoutingModule
  ]
})
export class GatewaysPageModule { }
