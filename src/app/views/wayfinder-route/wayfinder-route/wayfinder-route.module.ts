import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSidenavModule } from '@angular/material/sidenav';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { FilterPipeModule } from '../../../pipes/filter/filter.pipe.module';
import { MatSingleSelectComponent } from '../../../views/shared/fields/material/single-select/single-select.component';
import { SelectDestinationComponent } from './select-destination/select-destination.component';
import { WayfinderRoutePageRoutingModule } from './wayfinder-route-routing.module';
import { WayFinderRouteBll } from './wayfinder-route.bll';
import { WayfinderRoutePage } from './wayfinder-route.page';

@NgModule({
  providers: [WayFinderRouteBll],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatSidenavModule,
    FilterPipeModule,
    MatSingleSelectComponent,
    TranslateModule,
    WayfinderRoutePageRoutingModule
  ],
  declarations: [
    WayfinderRoutePage,
    SelectDestinationComponent
  ]
})
export class WayfinderRoutePageModule { }
