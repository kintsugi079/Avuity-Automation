import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AreaTypesPage } from './area-types.page';

const routes: Routes = [
  {
    path: '',
    component: AreaTypesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreaTypesRoutingModule { }
