import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../../pipes/highlight/highlight.pipe.module';
import { NoDataFoundComponent } from '../../../shared/fallback/no-data-found/no-data-found.component';
import { MatMultiSelectComponent } from '../../../shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectComponent } from '../../../shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../../shared/fields/material/single-select/single-select.component';
import { MultiSelectComponent } from '../../../shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../shared/pager/pager.component';
import { CreateEditNetworkComponent } from './create-edit-network/create-edit-network.component';
import { MaterialModule } from './material.module';
import { NetworkPageRoutingModule as NetworksPageRoutingModule } from './networks-routing.module';
import { NetworksPage } from './networks.page';
import { ViewNetworkComponent } from './view-network/view-network.component';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    PagerComponent,
    MultiSelectComponent,
    MatMultiSelectComponent,
    MatSingleSelectComponent,
    MatSearchSelectComponent,
    NoDataFoundComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    NetworksPageRoutingModule
  ],
  declarations: [
    NetworksPage,
    ViewNetworkComponent,
    CreateEditNetworkComponent
  ]
})
export class NetworksPageModule { }
