import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { FirmwareDeploymentPage } from './firmware-deployment.page';

const routes: Routes = [
  {
    path: '',
    component: FirmwareDeploymentPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class FirmwareDeploymentPageRoutingModule { }
