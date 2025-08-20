import { CommonModule, DatePipe } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../../views/shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { MaterialModule } from './material.module';
import { SensorDialogModule } from './sensor-dialog/sensor-dialog.module';
import { SensorsPageRoutingModule } from './sensors-routing.module';
import { SensorsPage } from './sensors.page';

@NgModule({
  providers: [DatePipe],
  declarations: [
    SensorsPage
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    PagerComponent,
    MaterialModule,
    MultiSelectComponent,
    SensorDialogModule,
    DeleteConfirmationComponent,
    NoDataFoundComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    SensorsPageRoutingModule
  ]
})
export class SensorsPageModule { }
