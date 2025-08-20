import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { MultiSelectComponent } from '../../shared/fields/multi-select/multi-select.component';
import { BuildingStackPlanPageRoutingModule } from './building-stack-plan-routing.module';
import { BuildingStackPlanPage } from './building-stack-plan.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatSelectModule,
    MultiSelectComponent,
    NgxDaterangepickerMd.forRoot(),
    BuildingStackPlanPageRoutingModule
  ],
  declarations: [BuildingStackPlanPage]
})
export class BuildingStackPlanPageModule { }
