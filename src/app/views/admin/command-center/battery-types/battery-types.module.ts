import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { BatteryTypesRoutingModule } from './battery-types-routing.module';
import { BatteryTypesPage } from './battery-types.page';
import { EditBatteryTypeDialogComponent } from './edit-battery-type-dialog/edit-battery-type-dialog.component';
import { MaterialModule } from './material.module';
import { NoDataFoundComponent } from 'src/app/views/shared/fallback/no-data-found/no-data-found.component';

@NgModule({
  declarations: [
    EditBatteryTypeDialogComponent,
    BatteryTypesPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    NoDataFoundComponent,
    IonicModule,
    MaterialModule,
    DirectivesModule,
    BatteryTypesRoutingModule
  ]
})
export class BatteryTypesModule { }
