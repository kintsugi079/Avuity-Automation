import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BrandInfoPage } from './brand-info.page';

const routes: Routes = [
  {
    path: '',
    component: BrandInfoPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BrandInfoPageRoutingModule { }
