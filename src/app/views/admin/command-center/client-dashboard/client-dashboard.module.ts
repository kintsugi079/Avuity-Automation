import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { MatDateRangeModule } from '../../../../views/shared/fields/material/date-range/date-range.module';
import { DownGatewaysModalPage } from '../../../components/down-gateways-modal/down-gateways-modal.page';
import { ModalPanelModule } from '../../../modals/modal-panel/modal-panel.module';
import { ClientDashboardPageRoutingModule } from './client-dashboard-routing.module';
import { ClientDashboardPage } from './client-dashboard.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatDividerModule,
    MatIconModule,
    MatSelectModule,
    MatTableModule,
    ModalPanelModule,
    MatDateRangeModule,
    DownGatewaysModalPage,
    ClientDashboardPageRoutingModule
  ],
  declarations: [ClientDashboardPage]
})
export class ClientDashboardPageModule { }
