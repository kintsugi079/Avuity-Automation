import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DeleteConfirmationModule } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.module';
import { MultiSelectModule } from '../../../../views/shared/fields/multi-select/multi-select.module';
import { SingleSelectModule } from '../../../../views/shared/fields/single-select/single-select.module';
import { PagerModule } from '../../../../views/shared/pager/pager.module';
import { AreaCategoriesRoutingModule } from './area-categories-routing.module';
import { AreaCategoriesPage } from './area-categories.page';
import { AreaCategoryDialogComponent } from './area-category-dialog/area-category-dialog.component';
import { MaterialModule } from './material.module';
import { NoDataFoundComponent } from 'src/app/views/shared/fallback/no-data-found/no-data-found.component';

@NgModule({
  declarations: [
    AreaCategoryDialogComponent,
    AreaCategoriesPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    NoDataFoundComponent,
    IonicModule,
    PagerModule,
    MaterialModule,
    SingleSelectModule,
    MultiSelectModule,
    DeleteConfirmationModule,
    AreaCategoriesRoutingModule
  ]
})
export class AreaCategoriesModule { }
