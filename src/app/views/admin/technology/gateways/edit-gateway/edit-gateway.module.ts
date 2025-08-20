import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { MatSearchMultiSelectComponent } from '../../../../../views/shared/fields/material/search-multi-select/search-multi-select.component';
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
    MatSearchMultiSelectComponent,
    EditGatewayRoutingModule
  ]
})
export class EditGatewayModule { }
