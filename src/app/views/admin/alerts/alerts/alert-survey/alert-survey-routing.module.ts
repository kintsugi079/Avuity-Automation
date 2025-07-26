import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ChangeGuard } from '../../../../../guards/change.guard';
import { ChangeConfirmationModule } from '../../../../../views/shared/dialogs/change-confirmation/change-confirmation.module';
import { AlertSurveyPage } from './alert-survey.page';

const routes: Routes = [
  {
    path: '',
    component: AlertSurveyPage,
    canDeactivate: [ChangeGuard]
  }
];

@NgModule({
  providers: [ChangeGuard],
  imports: [
    ChangeConfirmationModule,
    RouterModule.forChild(routes)
  ],
  exports: [RouterModule]
})
export class AlertSurveyRoutingModule { }
