import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ChangeGuard } from '../../guards/change.guard';
import { ChangeConfirmationModule } from '../../views/shared/dialogs/change-confirmation/change-confirmation.module';
import { EditorComponent } from './editor.component';

const routes: Routes = [
  {
    path: '',
    component: EditorComponent,
    canDeactivate: [ChangeGuard],
    runGuardsAndResolvers: 'paramsOrQueryParamsChange'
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
export class EditorRoutingModule { }
