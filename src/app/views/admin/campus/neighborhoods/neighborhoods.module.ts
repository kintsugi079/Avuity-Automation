import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { MaterialModule } from '../material.module';
import { CreateEditNeighborhoodComponent } from './create-edit-neighborhood/create-edit-neighborhood.component';
import { DualListboxComponent } from './create-edit-neighborhood/dual-listbox/dual-listbox.component';
import { NeighborhoodsPageRoutingModule } from './neighborhoods-routing.module';
import { NeighborhoodsPage } from './neighborhoods.page';
import { ViewNeighborhoodComponent } from './view-neighborhood/view-neighborhood.component';

@NgModule({
  declarations: [
    NeighborhoodsPage,
    ViewNeighborhoodComponent,
    CreateEditNeighborhoodComponent,
    DualListboxComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    NoDataFoundComponent,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    PagerComponent,
    NeighborhoodsPageRoutingModule
  ]
})
export class NeighborhoodsPageModule { }
