import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { DeleteConfirmationModule } from '../../shared/dialogs/delete-confirmation/delete-confirmation.module';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
import { PagerModule } from '../../shared/pager/pager.module';
import { AssetTypesRoutingModule } from './asset-types-routing.module';
import { AssetTypesPage } from './asset-types.page';
import { AssetTypeDialogComponent } from './asset-type-dialog/asset-type-dialog.component';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AssetTypeDialogComponent,
    AssetTypesPage
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    PagerModule,
    MaterialModule,
    NoDataFoundComponent,
    DeleteConfirmationModule,
    AssetTypesRoutingModule
  ]
})
export class AssetTypesModule { }
