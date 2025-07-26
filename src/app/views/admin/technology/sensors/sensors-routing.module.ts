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
    loadChildren: () => import('./upload-sensors/upload-sensors.module').then( m => m.UploadSensorsPageModule)
  },
  {
    path: 'edit-sensor/:id',
    loadChildren: () => import('./edit-sensor/edit-sensor.module').then(m => m.EditSensorModule)
  },
  {
    path: 'view-sensor/:id',
    loadChildren: () => import('./view-sensor/view-sensor.module').then(m => m.ViewSensorModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SensorsPageRoutingModule { }
