import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSidenavModule } from '@angular/material/sidenav';
import { IonicModule } from '@ionic/angular';
import { TranslateModule } from '@ngx-translate/core';
import { FilterPipeModule } from '../../../pipes/filter/filter.pipe.module';
import { MatSingleSelectModule } from '../../../views/shared/fields/material/single-select/single-select.module';
import { SelectDestinationComponent } from './select-destination/select-destination.component';
import { WayfinderRoutePageRoutingModule } from './wayfinder-route-routing.module';
import { WayfinderRoutePage } from './wayfinder-route.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatSidenavModule,
    FilterPipeModule,
    MatSingleSelectModule,
    TranslateModule,
    WayfinderRoutePageRoutingModule
  ],
  declarations: [
    WayfinderRoutePage,
    SelectDestinationComponent
  ]
})
export class WayfinderRoutePageModule { }
