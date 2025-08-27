import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { NgxDualListboxComponent } from './index.component';

@NgModule({
  declarations: [NgxDualListboxComponent],
  imports: [CommonModule],
  exports: [NgxDualListboxComponent]
})
export class NgxDualListboxModule {
  static forRoot(): ModuleWithProviders<NgxDualListboxModule> {
    return {
      ngModule: NgxDualListboxModule
    };
  }
}
