import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { MaterialModule } from './material.module';
import { ViewGatewayRoutingModule } from './view-gateway-routing.module';
import { ViewGatewayComponent } from './view-gateway.component';
import { NoDataFoundComponent } from 'src/app/views/shared/fallback/no-data-found/no-data-found.component';

@NgModule({
  declarations: [
    ViewGatewayComponent
  ],
  imports: [
    CommonModule,
    IonicModule,
    MaterialModule,
    NoDataFoundComponent,
    ViewGatewayRoutingModule
  ]
})
export class ViewGatewayModule { }
