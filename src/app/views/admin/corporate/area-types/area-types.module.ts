import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DirectivesModule } from '../../../../directives/directives.module';
import { DeleteConfirmationModule } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.module';
import { MultiSelectModule } from '../../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectModule } from '../../../../views/shared/fields/single-select/single-select.module';
import { PagerModule } from '../../../../views/shared/pager/pager.module';
import { AreaTypeDialogComponent } from './area-type-dialog/area-type-dialog.component';
import { AreaTypesRoutingModule } from './area-types-routing.module';
import { AreaTypesPage } from './area-types.page';
import { MaterialModule } from './material.module';
import { NoDataFoundComponent } from 'src/app/views/shared/fallback/no-data-found/no-data-found.component';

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
    PagerModule,
    MaterialModule,
    NoDataFoundComponent,
    SingleSelectModule,
    MultiSelectModule,
    DeleteConfirmationModule,
    DirectivesModule,
    AreaTypesRoutingModule
  ]
})
export class AreaTypesModule { }
