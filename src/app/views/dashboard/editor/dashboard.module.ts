import { ScrollingModule } from '@angular/cdk/scrolling';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { LinearLayoutModule } from '../dynamic/views/editor/linear-layout/linear-layout.module';
import { DashboardComponent } from './dashboard.component';

@NgModule({
  declarations: [DashboardComponent],
  exports: [DashboardComponent],
  imports: [
    CommonModule,
    ScrollingModule,
    LinearLayoutModule
  ]
})
export class DashboardModule { }
