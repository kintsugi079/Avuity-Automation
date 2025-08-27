import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { IonicModule, ModalController, PopoverController } from '@ionic/angular';
import { Base } from 'src/app/commons/base';
import { AlertPageBll } from './alert.page.bll';

@Component({
  standalone: true,
  selector: 'app-alert',
  templateUrl: './alert.page.html',
  styleUrls: ['./alert.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatProgressSpinnerModule
  ],
  providers: [AlertPageBll]
})
export class AlertPage extends Base implements OnInit {

  isMobileDevice: boolean;

  isLoading: boolean;

  get baseUrl(): string {
    return this.bll.storage.baseUrl;
  }

  constructor(
    private popoverController: PopoverController,
    private modalController: ModalController,
    public bll: AlertPageBll
  ) {
    super();
    this.isMobileDevice = bll.isMobileDevice;
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadCommunityAlerts();
  }

  closeModal(): void {
    this.isMobileDevice ? this.modalController.dismiss() : this.popoverController.dismiss();
  }

}
