import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { PropertiesComponent } from './properties.component';
import { SheetModule } from './sheet/sheet.module';

@NgModule({
  declarations: [
    PropertiesComponent
  ],
  exports: [
    PropertiesComponent
  ],
  imports: [
    CommonModule,
    SheetModule
  ]
})
export class PropertiesModule { }
