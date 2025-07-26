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
    loadChildren: () => import('./area-upload/area-upload.module').then(m => m.AreaUploadPageModule)
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreasRoutingModule { }
