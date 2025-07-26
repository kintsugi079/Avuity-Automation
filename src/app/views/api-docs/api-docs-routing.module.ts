import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ApiDocsPage } from './api-docs.page';

const routes: Routes = [
  {
    path: '',
    component: ApiDocsPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ApiDocsPageRoutingModule { }
