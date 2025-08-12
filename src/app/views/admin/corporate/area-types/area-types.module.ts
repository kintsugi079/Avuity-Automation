import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectModule } from '../../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectComponent } from '../../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { AreaTypeDialogComponent } from './area-type-dialog/area-type-dialog.component';
import { AreaTypesRoutingModule } from './area-types-routing.module';
import { AreaTypesPage } from './area-types.page';
import { MaterialModule } from './material.module';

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
    PagerComponent,
    MaterialModule,
    NoDataFoundComponent,
    SingleSelectComponent,
    MultiSelectModule,
    DeleteConfirmationComponent,
    DirectivesModule,
    AreaTypesRoutingModule
  ]
})
export class AreaTypesModule { }
