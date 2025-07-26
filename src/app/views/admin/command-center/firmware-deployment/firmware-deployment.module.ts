import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { FirmwareDeploymentPageRoutingModule } from './firmware-deployment-routing.module';
import { FirmwareDeploymentPage } from './firmware-deployment.page';
import { MatButtonModule } from '@angular/material/button';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatStepperModule,
    MatTableModule,
    FirmwareDeploymentPageRoutingModule
  ],
  declarations: [FirmwareDeploymentPage]
})
export class FirmwareDeploymentPageModule { }
