import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AreaCategoryAnalysisPage } from './area-category-analysis.page';

const routes: Routes = [
  {
    path: '',
    component: AreaCategoryAnalysisPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreaCategoryAnalysisPageRoutingModule { }
