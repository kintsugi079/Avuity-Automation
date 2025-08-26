import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { CreateEditDepartmentComponent } from './create-edit-department/create-edit-department.component';
import { DepartmentPageRoutingModule } from './department-routing.module';
import { DepartmentPage } from './department.page';
import { MaterialModule } from './material.module';
import { ViewDepartmentComponent } from './view-department/view-department.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    ReactiveFormsModule,
    NoDataFoundComponent,
    DepartmentPageRoutingModule
  ],
  declarations: [
    DepartmentPage,
    ViewDepartmentComponent,
    CreateEditDepartmentComponent
  ]
})
export class DepartmentPageModule { }
