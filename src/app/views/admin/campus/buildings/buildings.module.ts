import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { MaterialModule } from '../material.module';
import { BuildingsPageRoutingModule } from './buildings-routing.module';
import { BuildingsPage } from './buildings.page';
import { CreateEditBuildingComponent } from './create-edit-building/create-edit-building.component';
import { ViewBuildingComponent } from './view-building/view-building.component';

@NgModule({
  declarations: [
    BuildingsPage,
    ViewBuildingComponent,
    CreateEditBuildingComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    PagerComponent,
    NoDataFoundComponent,
    BuildingsPageRoutingModule
  ]
})
export class BuildingsPageModule { }
