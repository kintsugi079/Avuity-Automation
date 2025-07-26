import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatListModule } from '@angular/material/list';
import { IonicModule } from '@ionic/angular';
import { ApiDocsPageRoutingModule } from './api-docs-routing.module';
import { ApiDocsPage } from './api-docs.page';

@NgModule({
  imports: [
    CommonModule,
    IonicModule,
    MatCardModule,
    MatListModule,
    MatExpansionModule,
    ApiDocsPageRoutingModule
  ],
  declarations: [ApiDocsPage]
})
export class ApiDocsPageModule { }
