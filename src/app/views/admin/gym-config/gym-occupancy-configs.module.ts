import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { ColorModule } from '../../../views/shared/fields/color/color.module';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { ModalPanelModule } from '../../modals/modal-panel/modal-panel.module';
import { CreateOrUpdateModalComponent } from './create-or-update-modal/create-or-update-modal.component';
import { GymOccupancyConfigsRoutingModule } from './gym-occupancy-config-routing.module';
import { GymOccupancyConfigsPage } from './gym-occupancy-configs.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    CreateOrUpdateModalComponent,
    GymOccupancyConfigsPage
  ],
  imports: [
    CommonModule,
    IonicModule,
    MaterialModule,
    ModalPanelModule,
    SingleSelectComponent,
    ColorModule,
    NoDataFoundComponent,
    GymOccupancyConfigsRoutingModule
  ]
})
export class GymOccupancyConfigModule { }
