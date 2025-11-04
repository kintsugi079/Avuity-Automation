import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { MatSortModule } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { AreaTypeDialogComponent } from './area-type-dialog/area-type-dialog.component';
import { AreaTypesRoutingModule } from './area-types-routing.module';
import { AreaTypesPage } from './area-types.page';

@NgModule({
  declarations: [
    AreaTypeDialogComponent,
    AreaTypesPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    // Material
    MatButtonModule,
    MatDialogModule,
    MatIconModule,
    MatMenuModule,
    MatSelectModule,
    MatSortModule,
    MatTableModule,
    MatTooltipModule,
    // Material
    PagerComponent,
    NoDataFoundComponent,
    SingleSelectComponent,
    MultiSelectComponent,
    DirectivesModule,
    AreaTypesRoutingModule
  ]
})
export class AreaTypesModule { }
