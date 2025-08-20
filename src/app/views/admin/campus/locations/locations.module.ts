import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { MaterialModule } from '../material.module';
import { CreateEditLocationComponent } from './create-edit-location/create-edit-location.component';
import { LocationsPageRoutingModule } from './locations-routing.module';
import { LocationsPage } from './locations.page';
import { ViewLocationComponent } from './view-location/view-location.component';

@NgModule({
  declarations: [
    LocationsPage,
    ViewLocationComponent,
    CreateEditLocationComponent
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    MatSlideToggleModule,
    PagerComponent,
    DirectivesModule,
    NoDataFoundComponent,
    LocationsPageRoutingModule
  ]
})
export class LocationsPageModule { }
