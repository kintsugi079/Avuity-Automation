import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WayfinderConfigsPage } from './wayfinder-configs.page';

const routes: Routes = [
  {
    path: '',
    component: WayfinderConfigsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WayfinderConfigsRoutingModule { }
