import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DeleteConfirmationComponent } from '../../../../views/shared/dialogs/delete-confirmation/delete-confirmation.component';
import { NoDataFoundComponent } from '../../../../views/shared/fallback/no-data-found/no-data-found.component';
import { MultiSelectComponent } from '../../../../views/shared/fields/multi-select/multi-select.component';
import { SingleSelectComponent } from '../../../../views/shared/fields/single-select/single-select.component';
import { PagerComponent } from '../../../../views/shared/pager/pager.component';
import { AreaCategoriesRoutingModule } from './area-categories-routing.module';
import { AreaCategoriesPage } from './area-categories.page';
import { AreaCategoryDialogComponent } from './area-category-dialog/area-category-dialog.component';
import { MaterialModule } from './material.module';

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
    PagerComponent,
    MaterialModule,
    SingleSelectComponent,
    MultiSelectComponent,
    DeleteConfirmationComponent,
    AreaCategoriesRoutingModule
  ]
})
export class AreaCategoriesModule { }
