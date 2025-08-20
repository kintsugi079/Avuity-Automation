import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../../views/shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { GatewayDialogModule } from './gateway-dialog/gateway-dialog.module';
import { GatewaysPageRoutingModule } from './gateways-routing.module';
import { GatewaysPage } from './gateways.page';
import { MaterialModule } from './material.module';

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
    MultiSelectComponent,
    PagerComponent,
    GatewayDialogModule,
    DeleteConfirmationComponent,
    NoDataFoundComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    GatewaysPageRoutingModule
  ]
})
export class GatewaysPageModule { }
