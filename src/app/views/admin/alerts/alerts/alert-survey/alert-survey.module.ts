import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { IonicModule } from '@ionic/angular';
import { AlertSurveyRoutingModule } from './alert-survey-routing.module';
import { AlertSurveyPage } from './alert-survey.page';
import { MaterialModule } from './material.module';

@NgModule({
  declarations: [
    AlertSurveyPage
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    MaterialModule,
    AlertSurveyRoutingModule
  ]
})
export class AlertSurveyModule { }
