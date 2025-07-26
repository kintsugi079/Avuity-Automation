import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UploadSensorsPage } from './upload-sensors.page';

const routes: Routes = [
  {
    path: '',
    component: UploadSensorsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UploadSensorsPageRoutingModule { }
