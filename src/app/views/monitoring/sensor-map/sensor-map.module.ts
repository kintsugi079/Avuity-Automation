import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../pipes/highlight/highlight.pipe.module';
import { FloorMapModule } from '../../../views/components/floor-map/floor-map.module';
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatMultiSelectGrpComponent } from '../../../views/shared/fields/material/multi-select-grp/multi-select-grp.component';
import { MatMultiSelectComponent } from '../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSearchMultiSelectComponent } from '../../../views/shared/fields/material/search-multi-select/search-multi-select.component';
import { MatSearchSelectComponent } from '../../../views/shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../../views/shared/fields/material/single-select/single-select.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
import { MaterialModule } from './material.module';
import { SensorAreaDetailsComponent } from './sensor-map-area/sensor-area-details.component';
import { SensorMapPageRoutingModule } from './sensor-map-routing.module';
import { SensorMapPage } from './sensor-map.page';

@NgModule({
  declarations: [
    SensorAreaDetailsComponent,
    SensorMapPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    PagerComponent,
    MultiSelectComponent,
    MatMultiSelectComponent,
    MatSingleSelectComponent,
    MatSearchSelectComponent,
    MatSearchMultiSelectComponent,
    MatMultiSelectGrpComponent,
    NoDataFoundComponent,
    DeleteConfirmationComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    FloorMapModule,
    SensorMapPageRoutingModule
  ],
  providers: [DatePipe]
})
export class SensorMapPageModule { }
