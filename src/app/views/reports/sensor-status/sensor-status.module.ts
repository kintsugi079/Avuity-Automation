import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { ModalPanelModule } from '../../modals/modal-panel/modal-panel.module';
import { DownGatewaysModalPage } from './down-gateways-modal/down-gateways-modal.page';
import { SensorStatusPageRoutingModule } from './sensor-status-routing.module';
import { SensorStatusPage } from './sensor-status.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatDividerModule,
    MatIconModule,
    MatSelectModule,
    MatTableModule,
    ModalPanelModule,
    NgxDaterangepickerMd.forRoot(),
    SensorStatusPageRoutingModule
  ],
  declarations: [
    SensorStatusPage,
    DownGatewaysModalPage
  ]
})
export class SensorStatusPageModule { }
