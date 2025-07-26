import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { ChangeConfirmationModule } from '../../../views/shared/dialogs/change-confirmation/change-confirmation.module';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectModule } from '../../../views/shared/fields/multi-select/multi-select.module';
import { PagerModule } from '../../../views/shared/pager/pager.module';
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
    PagerModule,
    MultiSelectModule,
    ChangeConfirmationModule,
    GatewayStatusPageRoutingModule
  ],
  declarations: [GatewayStatusPage]
})
export class GatewayStatusPageModule { }
