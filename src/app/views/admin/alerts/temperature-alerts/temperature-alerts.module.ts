import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { ModalPanelModule } from '../../../modals/modal-panel/modal-panel.module';
import { MaterialModule } from './material.module';
import { SelectAreasModalComponent } from './select-areas-modal/select-areas-modal.component';
import { TemperatureAlertsRoutingModule } from './temperature-alerts-routing.module';
import { TemperatureAlertsPage } from './temperature-alerts.page';
import { ViewAlertDialogComponent } from './view-alert-dialog/view-alert-dialog.component';
import { ViewAlertInstancesDialogComponent } from './view-alert-instances-dialog/view-alert-instances-dialog.component';

@NgModule({
  declarations: [
    TemperatureAlertsPage,
    SelectAreasModalComponent,
    ViewAlertDialogComponent,
    ViewAlertInstancesDialogComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    NoDataFoundComponent,
    ModalPanelModule,
    DirectivesModule,
    DeleteConfirmationComponent,
    TemperatureAlertsRoutingModule
  ]
})
export class TemperatureAlertsModule { }
