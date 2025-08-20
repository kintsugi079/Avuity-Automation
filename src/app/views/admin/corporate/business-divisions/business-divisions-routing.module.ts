import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BusinessDivisionsPage } from './business-divisions.page';

const routes: Routes = [
  {
    path: '',
    component: BusinessDivisionsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BusinessDivisionPageRoutingModule { }
