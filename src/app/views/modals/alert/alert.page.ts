import { Component, OnInit } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { Observable } from 'rxjs';
import { StorageService } from '../../../services/storage/storage.service';
import { AlertBll } from './alert.bll';

@Component({
  standalone: false,
  selector: 'app-alert',
  templateUrl: './alert.page.html',
  styleUrls: ['./alert.page.scss'],
  providers: [AlertBll]
})
export class Alert implements OnInit {

  isLoading$: Observable<boolean>;

  get baseUrl(): string {
    return this.storage.baseUrl;
  }

  constructor(
    private popoverController: PopoverController,
    public storage: StorageService,
    public bll: AlertBll
  ) { }

  ngOnInit(): void {
    this.isLoading$ = this.bll.isLoading$;
    this.bll.getCommunityAlerts();
  }

  closeModal(): void {
    this.popoverController.dismiss();
  }

}
