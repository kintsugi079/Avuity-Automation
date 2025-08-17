import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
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
import { DeleteConfirmationComponent } from '../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MatMultiSelectComponent } from '../../../views/shared/fields/material/multi-select/multi-select.component';
import { MatSearchSelectComponent } from '../../../views/shared/fields/material/search-select/search-select.component';
import { MatSingleSelectComponent } from '../../../views/shared/fields/material/single-select/single-select.component';
import { MultiSelectComponent } from '../../../views/shared/fields/multi-select/multi-select.component';
import { PagerComponent } from '../../../views/shared/pager/pager.component';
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

    // Material
    MatButtonModule,
    MatCheckboxModule,
    MatDividerModule,
    MatIconModule,
    MatMenuModule,
    MultiSelectComponent,
    MatSortModule,
    MatTableModule,
    // Material

    MatMultiSelectComponent,
    MatSingleSelectComponent,
    MatSearchSelectComponent,
    PagerComponent,
    NoDataFoundComponent,
    DeleteConfirmationComponent,
    DirectivesModule,
    DomSanitizerPipeModule,
    HighlightPipeModule,
    DownGatewaysPageRoutingModule
  ]
})
export class DownGatewaysPageModule { }
