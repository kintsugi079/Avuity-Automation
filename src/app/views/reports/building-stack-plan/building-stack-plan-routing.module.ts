import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BuildingStackPlanPage } from './building-stack-plan.page';

const routes: Routes = [
  {
    path: '',
    component: BuildingStackPlanPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BuildingStackPlanPageRoutingModule { }
