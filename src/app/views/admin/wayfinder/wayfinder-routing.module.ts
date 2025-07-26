import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WayfinderPage } from './wayfinder.page';

const routes: Routes = [
  {
    path: '',
    component: WayfinderPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WayfinderPageRoutingModule { }
