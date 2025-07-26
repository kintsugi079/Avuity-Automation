import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { EditNetworkTypeDialogComponent } from './edit-network-type-dialog/edit-network-type-dialog.component';
import { MaterialModule } from './material.module';
import { NetworkTypesRoutingModule } from './network-types-routing.module';
import { NetworkTypesPage } from './network-types.page';

@NgModule({
  declarations: [
    EditNetworkTypeDialogComponent,
    NetworkTypesPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    NoDataFoundComponent,
    DirectivesModule,
    NetworkTypesRoutingModule
  ]
})
export class NetworkTypesModule { }
