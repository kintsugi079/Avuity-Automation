import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NetworkTypesPage } from './network-types.page';

const routes: Routes = [
  {
    path: '',
    component: NetworkTypesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NetworkTypesRoutingModule { }
