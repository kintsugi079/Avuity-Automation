import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BatteryTypesPage } from './battery-types.page';

const routes: Routes = [
  {
    path: '',
    component: BatteryTypesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BatteryTypesRoutingModule { }
