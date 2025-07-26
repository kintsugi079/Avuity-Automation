import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AreaCategoriesPage } from './area-categories.page';

const routes: Routes = [
  {
    path: '',
    component: AreaCategoriesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreaCategoriesRoutingModule { }
