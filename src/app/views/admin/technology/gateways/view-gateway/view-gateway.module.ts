import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { ViewGatewayRoutingModule } from './view-gateway-routing.module';
import { ViewGatewayComponent } from './view-gateway.component';

@NgModule({
  declarations: [
    ViewGatewayComponent
  ],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatSortModule,
    MatTableModule,
    NoDataFoundComponent,
    ViewGatewayRoutingModule
  ]
})
export class ViewGatewayModule { }
