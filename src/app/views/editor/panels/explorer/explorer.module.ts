import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ExplorerComponent } from './explorer.component';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    ExplorerComponent
  ],
  exports: [
    ExplorerComponent
  ],
  imports: [
    CommonModule,
    MaterialModule
  ]
})
export class ExplorerModule { }
