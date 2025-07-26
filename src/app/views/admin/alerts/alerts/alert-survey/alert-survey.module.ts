import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AlertSurveyRoutingModule } from './alert-survey-routing.module';
import { AlertSurveyPage } from './alert-survey.page';
import { MaterialModule } from './material.module';
import { MatCardModule } from '@angular/material/card';

@NgModule({
  declarations: [
    AlertSurveyPage
  ],
  imports: [
    CommonModule,
    CommonModule, 
    MaterialModule, 
    MatCardModule,
    ReactiveFormsModule, 
    IonicModule,
    AlertSurveyRoutingModule
  ]
})
export class AlertSurveyModule { }
