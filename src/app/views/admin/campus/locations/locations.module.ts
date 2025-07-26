import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { PagerModule } from '../../../../views/shared/pager/pager.module';
import { MaterialModule } from '../material.module';
import { CreateEditLocationComponent } from './create-edit-location/create-edit-location.component';
import { LocationsPageRoutingModule } from './locations-routing.module';
import { LocationsPage } from './locations.page';
import { ViewLocationComponent } from './view-location/view-location.component';
import { NoDataFoundComponent } from 'src/app/views/shared/fallback/no-data-found/no-data-found.component';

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
    PagerModule,
    DirectivesModule,
    NoDataFoundComponent,
    LocationsPageRoutingModule
  ]
})
export class LocationsPageModule { }
