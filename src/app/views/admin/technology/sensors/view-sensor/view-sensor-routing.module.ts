import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SensorViewComponent } from './view-sensor.component';

const routes: Routes = [
  {
    path: '',
    component: SensorViewComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ViewSensorRoutingModule { }
