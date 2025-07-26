import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AreaGroupsPage } from './area-groups.page';

const routes: Routes = [
  {
    path: '',
    component: AreaGroupsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreaGroupsRoutingModule { }
