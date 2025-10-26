import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { ModalPanelModule } from '../../modals/modal-panel/modal-panel.module';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { DownGatewaysModalPage } from './down-gateways-modal/down-gateways-modal.page';
import { SensorStatusPageRoutingModule } from './sensor-status-routing.module';
import { SensorStatusPage } from './sensor-status.page';
import { ScrollingModule } from '@angular/cdk/scrolling';

@NgModule({
  declarations: [
    SensorStatusPage,
    DownGatewaysModalPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    ScrollingModule,
    MatDividerModule,
    MatIconModule,
    MatSelectModule,
    MatTableModule,
    ModalPanelModule,
    MatDateRangeModule,
    SensorStatusPageRoutingModule
  ]
})
export class SensorStatusPageModule { }
