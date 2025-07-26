import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { NgxDaterangepickerMd } from 'ngx-daterangepicker-material';
import { AreaCategoryAnalysisPageRoutingModule } from './area-category-analysis-routing.module';
import { AreaCategoryAnalysisPage } from './area-category-analysis.page';
import { MaterialModule } from './material.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MaterialModule,
    NgxDaterangepickerMd.forRoot(),
    AreaCategoryAnalysisPageRoutingModule
  ],
  declarations: [AreaCategoryAnalysisPage]
})
export class AreaCategoryAnalysisPageModule { }
