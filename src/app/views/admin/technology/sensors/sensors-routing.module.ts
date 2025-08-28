import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SensorsPage } from './sensors.page';

const routes: Routes = [
  {
    path: '',
    component: SensorsPage
  },
  {
    path: 'upload-sensors',
    loadComponent: () => import('./upload-sensors/upload-sensors.page').then(m => m.UploadSensorsPage)
  },
  {
    path: 'edit-sensor/:id',
    loadComponent: () => import('./edit-sensor/edit-sensor.page').then(m => m.EditSensorPage)
  },
  {
    path: 'view-sensor/:id',
    loadComponent: () => import('./view-sensor/view-sensor.page').then(m => m.ViewSensorPage)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SensorsPageRoutingModule { }
