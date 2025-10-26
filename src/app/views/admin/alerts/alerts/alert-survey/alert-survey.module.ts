import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatRadioModule } from '@angular/material/radio';
import { MatStepperModule } from '@angular/material/stepper';
import { IonicModule } from '@ionic/angular';
import { AlertSurveyRoutingModule } from './alert-survey-routing.module';
import { AlertSurveyPage } from './alert-survey.page';

@NgModule({
  declarations: [
    AlertSurveyPage
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonicModule,
    MatButtonModule,
    MatCardModule,
    MatDividerModule,
    MatIconModule,
    MatProgressBarModule,
    MatRadioModule,
    MatStepperModule,
    AlertSurveyRoutingModule
  ]
})
export class AlertSurveyModule { }
