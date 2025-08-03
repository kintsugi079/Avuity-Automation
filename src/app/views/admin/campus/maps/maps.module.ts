import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { MapDialogModule } from './map-dialog/map-dialog.module';
import { MapsRoutingModule } from './maps-routing.module';
import { MapsPage } from './maps.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    MapsPage
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    PagerComponent,
    MaterialModule,
    MapDialogModule,
    NoDataFoundComponent,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DirectivesModule,
    MapsRoutingModule
  ]
})
export class MapsModule { }
