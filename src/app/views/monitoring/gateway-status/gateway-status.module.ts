import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ChangeConfirmationModule } from '../../../views/shared/dialogs/change-confirmation/change-confirmation.module';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { GatewayStatusPageRoutingModule } from './gateway-status-routing.module';
import { GatewayStatusPage } from './gateway-status.page';
import { MaterialModule } from './material.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    NoDataFoundComponent,
    ReactiveFormsModule,
    PagerComponent,
    MultiSelectComponent,
    ChangeConfirmationModule,
    GatewayStatusPageRoutingModule
  ],
  declarations: [GatewayStatusPage]
})
export class GatewayStatusPageModule { }
