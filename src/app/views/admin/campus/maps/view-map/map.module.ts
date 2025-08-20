import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../../directives/directives.module';
import { AuthImageComponent } from '../../../../../views/shared/auth-image/auth-image.component';
import { ChangeConfirmationModule } from '../../../../../views/shared/dialogs/change-confirmation/change-confirmation.module';
import { MatMultiSelectGrpComponent } from '../../../../../views/shared/fields/material/multi-select-grp/multi-select-grp.component';
import { MatSearchSelectComponent } from '../../../../../views/shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../../../../views/shared/fields/material/single-select/single-select.component';
import { MatTimeRangeComponent } from '../../../../../views/shared/fields/material/time-range/time-range.component';
import { AreaDialogModule } from '../../../corporate/areas/area-dialog/area-dialog.module';
import { MapDialogModule } from '../map-dialog/map-dialog.module';
import { FloorConfigComponent } from './floor-config/floor-config.component';
import { MapRoutingModule } from './map-routing.module';
import { MapPage } from './map.page';
import { MaterialModule } from './material.module';
import { PopupComponent } from './popup/popup.component';
import { SensorImageComponent } from './sensor-image/sensor-image.component';
import { SensorMapComponent } from './sensor-map/sensor-map.component';

import 'ol-ext/dist/ol-ext.css';
import 'ol/ol.css';

@NgModule({
  declarations: [
    FloorConfigComponent,
    SensorImageComponent,
    SensorMapComponent,
    PopupComponent,
    MapPage
  ],
  imports: [
    CommonModule,
    IonicModule,
    ReactiveFormsModule,
    MaterialModule,
    MatSingleSelectComponent,
    MatSearchSelectComponent,
    MatMultiSelectGrpComponent,
    MatTimeRangeComponent,
    AuthImageComponent,
    AreaDialogModule,
    MapDialogModule,
    ChangeConfirmationModule,
    DirectivesModule,
    MapRoutingModule
  ]
})
export class MapModule { }
