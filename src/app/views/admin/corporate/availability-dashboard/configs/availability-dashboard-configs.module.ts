import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { NoDataFoundComponent } from '../../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { ColorModule } from '../../../../../views/shared/fields/color/color.module';
import { ImageFileModule } from '../../../../../views/shared/fields/img-file/img-file.module';
import { MultiSelectModule } from '../../../../../views/shared/fields/multi-select/multi-select.module';
import { ModalPanelModule } from '../../../../modals/modal-panel/modal-panel.module';
import { RoutingModule } from './availability-dashboard-configs-routing.module';
import { AvailabilityDashboardConfigsPage } from './availability-dashboard-configs.page';
import { CreateOrUpdateModalComponent } from './create-or-update-modal/create-or-update-modal.component';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AvailabilityDashboardConfigsPage,
    CreateOrUpdateModalComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    ColorModule,
    ImageFileModule,
    NoDataFoundComponent,
    ModalPanelModule,
    MultiSelectModule,
    DirectivesModule,
    RoutingModule
  ]
})
export class AvailabilityDashboardConfigsModule { }
