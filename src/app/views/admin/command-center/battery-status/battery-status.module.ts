import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { BatteryStatusPageRoutingModule } from './battery-status-routing.module';
import { BatteryStatusPage } from './battery-status.page';

@NgModule({
  declarations: [
    BatteryStatusPage
  ],
  imports: [
    CommonModule,
    IonicModule,
    MatDividerModule,
    MatIconModule,
    MatTableModule,
    BatteryStatusPageRoutingModule
  ]
})
export class BatteryStatusPageModule { }
