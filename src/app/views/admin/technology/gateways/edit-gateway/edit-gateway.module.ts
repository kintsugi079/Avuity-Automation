import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { MatSearchMultiSelectModule } from '../../../../../views/shared/fields/material/search-multi-select/search-multi-select.module';
import { EditGatewayRoutingModule } from './edit-gateway-routing.module';
import { EditGatewayComponent } from './edit-gateway.component';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    EditGatewayComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    MatSearchMultiSelectModule,
    EditGatewayRoutingModule
  ]
})
export class EditGatewayModule { }
