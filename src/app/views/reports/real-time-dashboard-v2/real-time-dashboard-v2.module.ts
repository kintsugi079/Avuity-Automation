import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { RealTimeDashboardV2PageRoutingModule } from './real-time-dashboard-v2-routing.module';
import { RealTimeDashboardV2Page } from './real-time-dashboard-v2.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatDividerModule,
    MatIconModule,
    MatTableModule,
    MultiSelectComponent,
    RealTimeDashboardV2PageRoutingModule
  ],
  declarations: [RealTimeDashboardV2Page]
})
export class RealTimeDashboardV2PageModule { }
