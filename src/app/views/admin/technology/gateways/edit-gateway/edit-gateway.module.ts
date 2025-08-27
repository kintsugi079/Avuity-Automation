import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { IonicModule } from '@ionic/angular';
import { MatSearchMultiSelectComponent } from '../../../../../views/shared/fields/material/search-multi-select/search-multi-select.component';
import { EditGatewayRoutingModule } from './edit-gateway-routing.module';
import { EditGatewayComponent } from './edit-gateway.component';

@NgModule({
  declarations: [
    EditGatewayComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatTabsModule,
    MatSearchMultiSelectComponent,
    EditGatewayRoutingModule
  ]
})
export class EditGatewayModule { }
