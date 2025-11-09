import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { DeviceService } from '../../../services/device/device.service';
import { StorageService } from '../../../services/storage/storage.service';

@Component({
  standalone: true,
  selector: 'app-view-group-members',
  templateUrl: './view-group-members.page.html',
  styleUrls: ['./view-group-members.page.scss'],
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class ViewGroupMembersPage {

  @Input() group: any;

  isMobileDevice: boolean;

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(
    private modalController: ModalController,
    private storage: StorageService,
    private device: DeviceService
  ) {
    this.isMobileDevice = this.device.isMobile();
  }

  closeModal() {
    this.modalController.dismiss();
  }

}

