import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { CreateEditItemComponent } from './create-edit-item/create-edit-item.component';
import { DepartmentPageRoutingModule } from './department-routing.module';
import { DepartmentPage } from './department.page';
import { MaterialModule } from './material.module';
import { ViewItemComponent } from './view-item/view-item.component';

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
  declarations: [DepartmentPage, CreateEditItemComponent, ViewItemComponent]
})
export class DepartmentPageModule { }
