import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { SingleSelectComponent } from '../../../../views/shared/fields/single-select/single-select.component';
import { ModalPanelModule } from '../../../modals/modal-panel/modal-panel.module';
import { EditFirmwareDialogComponent } from './edit-firmware-dialog/edit-firmware-dialog.component';
import { EditFirmwareTypeModalComponent } from './edit-firmware-type-modal/edit-firmware-type-modal.component';
import { FirmwareTypesRoutingModule } from './firmware-types-routing.module';
import { FirmwareTypesPage } from './firmware-types.page';
import { FirmwaresPage } from './firmwares/firmwares.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    EditFirmwareTypeModalComponent,
    EditFirmwareDialogComponent,
    FirmwaresPage,
    FirmwareTypesPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    SingleSelectComponent,
    NoDataFoundComponent,
    ModalPanelModule,
    DirectivesModule,
    FirmwareTypesRoutingModule
  ]
})
export class FirmwareTypesModule { }
