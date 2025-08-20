import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { SingleSelectComponent } from '../../../views/shared/fields/single-select/single-select.component';
import { BuildingOccupancyDashboardPageRoutingModule } from './building-occupancy-dashboard-routing.module';
import { BuildingOccupancyDashboardPage } from './building-occupancy-dashboard.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatDatepickerModule,
    MatNativeDateModule,
    MatInputModule,
    MatSelectModule,
    // Material
    SingleSelectComponent,
    BuildingOccupancyDashboardPageRoutingModule
  ],
  declarations: [BuildingOccupancyDashboardPage]
})
export class BuildingOccupancyDashboardPageModule { }
