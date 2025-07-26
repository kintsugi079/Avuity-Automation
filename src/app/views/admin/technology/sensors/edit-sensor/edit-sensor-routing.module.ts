import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { EditSensorComponent } from './edit-sensor.component';

const routes: Routes = [
  {
    path: '',
    component: EditSensorComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EditSensorRoutingModule { }
