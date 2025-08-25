import { NgModule } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { AuthBridgePageRoutingModule } from './auth-bridge-routing.module';
import { AuthBridgePage } from './auth-bridge.page';

@NgModule({
  imports: [
    IonicModule,
    AuthBridgePageRoutingModule
  ],
  declarations: [AuthBridgePage]
})
export class AuthBridgePageModule { }
