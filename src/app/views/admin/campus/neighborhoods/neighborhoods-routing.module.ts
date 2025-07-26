import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { NeighborhoodsPage } from './neighborhoods.page';

const routes: Routes = [
  {
    path: '',
    component: NeighborhoodsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class NeighborhoodsPageRoutingModule { }
