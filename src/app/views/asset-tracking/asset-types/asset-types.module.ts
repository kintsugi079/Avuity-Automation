import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NoDataFoundComponent } from '../../shared/fallback/no-data-found/no-data-found.component';
import { PagerComponent } from '../../shared/pager/pager.component';
import { AssetTypeDialogComponent } from './asset-type-dialog/asset-type-dialog.component';
import { AssetTypesRoutingModule } from './asset-types-routing.module';
import { AssetTypesPage } from './asset-types.page';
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
    PagerComponent,
    MaterialModule,
    NoDataFoundComponent,
    AssetTypesRoutingModule
  ]
})
export class AssetTypesModule { }
