import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AreasPage } from './areas.page';

const routes: Routes = [
  {
    path: '',
    component: AreasPage
  },
  {
    path: 'area-upload',
    loadComponent: () => import('./area-upload/area-upload.page').then(m => m.AreaUploadPage)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreasRoutingModule { }
