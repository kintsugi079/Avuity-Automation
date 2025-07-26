import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AssetTypesPage } from './asset-types.page';

const routes: Routes = [
  {
    path: '',
    component: AssetTypesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AssetTypesRoutingModule { }
