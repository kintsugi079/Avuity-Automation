import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WayfinderRoutePage } from './wayfinder-route.page';

const routes: Routes = [
  {
    path: '',
    component: WayfinderRoutePage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WayfinderRoutePageRoutingModule { }
