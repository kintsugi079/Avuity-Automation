import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HeatMapPage } from './heatmap.page';

const routes: Routes = [
  {
    path: '',
    component: HeatMapPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class HeapMapPageRoutingModule { }
