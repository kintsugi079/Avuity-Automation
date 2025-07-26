import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BusinessDivisionPage } from './business-division.page';

const routes: Routes = [
  {
    path: '',
    component: BusinessDivisionPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BusinessDivisionPageRoutingModule { }
