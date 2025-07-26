import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { DirectivesModule } from '../../../../directives/directives.module';
import { MaterialModule } from './material.module';
import { ToolboxComponent } from './toolbox.component';

@NgModule({
  declarations: [
    ToolboxComponent
  ],
  exports: [
    ToolboxComponent
  ],
  imports: [
    CommonModule,
    MaterialModule,
    DirectivesModule
  ]
})
export class ToolboxModule { }
