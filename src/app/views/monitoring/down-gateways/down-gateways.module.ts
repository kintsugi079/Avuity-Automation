import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../directives/directives.module';
import { DomSanitizerPipeModule } from '../../../pipes/dom-sanitizer/dom-sanitizer.pipe.module';
import { HighlightPipeModule } from '../../../pipes/highlight/highlight.pipe.module';
import { DeleteConfirmationModule } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.module';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectModule } from '../../../views/shared/fields/material/search-select/search-select.module';
import { MatSingleSelectModule } from '../../../views/shared/fields/material/single-select/single-select.module';
import { MultiSelectModule } from '../../../views/shared/fields/multi-select/multi-select.module';
import { PagerModule } from '../../../views/shared/pager/pager.module';
import { DownGatewaysPageRoutingModule } from './down-gateways-routing.module';
import { DownGatewaysPage } from './down-gateways.page';

@NgModule({
  declarations: [
    DownGatewaysPage
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    PagerModule,
    // Material
    MatCheckboxModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MultiSelectModule,
    MatSortModule,
    MatTableModule,
    // Material
    MultiSelectComponent,
    MatSingleSelectModule,
    MatSearchSelectModule,
    NoDataFoundComponent,
    DeleteConfirmationModule,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DownGatewaysPageRoutingModule
  ]
})
export class DownGatewaysPageModule { }
