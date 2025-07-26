import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerModule } from '../../../../views/shared/pager/pager.module';
import { MaterialModule } from '../material.module';
import { CreateEditFloorComponent } from './create-edit-floor/create-edit-floor.component';
import { FloorsPageRoutingModule } from './floors-routing.module';
import { FloorsPage } from './floors.page';
import { ViewFloorComponent } from './view-floor/view-floor.component';

@NgModule({
  declarations: [
    FloorsPage,
    CreateEditFloorComponent,
    ViewFloorComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    PagerModule,
    NoDataFoundComponent,
    FloorsPageRoutingModule
  ]
})
export class FloorsPageModule { }
