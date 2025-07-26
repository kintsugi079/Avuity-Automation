import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AreaUploadPage } from './area-upload.page';

const routes: Routes = [
  {
    path: '',
    component: AreaUploadPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AreaUploadPageRoutingModule { }
