import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FirmwareTypesPage } from './firmware-types.page';

const routes: Routes = [
  {
    path: '',
    component: FirmwareTypesPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FirmwareTypesRoutingModule { }
