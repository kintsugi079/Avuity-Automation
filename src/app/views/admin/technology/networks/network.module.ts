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
import { MatSearchSelectComponent } from '../../../../views/shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../../../views/shared/fields/material/single-select/single-select.component';
import { MultiSelectComponent } from '../../../../views/shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { GatewayDialogModule } from '../gateways/gateway-dialog/gateway-dialog.module';
import { SensorDialogModule } from '../sensors/sensor-dialog/sensor-dialog.module';
import { CreateEditItemComponent } from './create-edit-item/create-edit-item.component';
import { MaterialModule } from './material.module';
import { NetworkPageRoutingModule } from './network-routing.module';
import { NetworkPage } from './network.page';
import { ViewItemComponent } from './view-item/view-item.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerComponent,
    MaterialModule,
    MultiSelectComponent,
    MatMultiSelectComponent,
    MatSingleSelectComponent,
    MatSearchSelectComponent,
    NoDataFoundComponent,
    GatewayDialogModule,
    SensorDialogModule,
    DeleteConfirmationComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    NetworkPageRoutingModule
  ],
  declarations: [
    NetworkPage,
    CreateEditItemComponent,
    ViewItemComponent
  ]
})
export class NetworkPageModule { }
