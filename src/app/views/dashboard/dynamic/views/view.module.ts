import { NgModule } from '@angular/core';
import { FallbackViewModule } from './fallback-view/fallback-view.module';
import { LinearLayoutModule } from './linear-layout/linear-layout.module';

@NgModule({
  declarations: [],
  imports: [
    LinearLayoutModule,
    FallbackViewModule
  ]
})
export class ViewModule { }
