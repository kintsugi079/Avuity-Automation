import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatStepperModule } from '@angular/material/stepper';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { uniqBy } from 'lodash';
import { BasePage } from '../../../../commons/base.page';
import { FirmwareDeploymentBll } from './firmware-deployment.bll';

@Component({
  standalone: true,
  selector: 'app-firmware-deployment',
  templateUrl: './firmware-deployment.page.html',
  styleUrls: ['./firmware-deployment.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatStepperModule,
    MatTableModule
  ],
  providers: [FirmwareDeploymentBll]
})
export class FirmwareDeploymentPage extends BasePage implements OnInit, OnDestroy {

  isLoading: boolean;
  isTimerRunning: boolean;
  isDeployed: boolean;
  counters;

  constructor(public bll: FirmwareDeploymentBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.loadClients();
  }

  resetForm() {
    this.bll.form = { deploymentType: 1, client: '', building: '', floors: [], firmware: '' };
  }

  clientChanged() {
    this.bll.form.building = "";
    this.bll.form.floors = [];
    this.bll.assets.floors = [];
    this.bll.loadClientsAsset(this.bll.form.client);
  }

  buildingChanged() {
    this.bll.form.floors = [];
    this.bll.assets.floors = [];
    let floors = uniqBy(this.bll.assetData.map(item => { return { id: item.floorId, name: item.floorName, buildingId: item.buildingId }; }), 'id');
    this.bll.assets.floors = floors.filter(item => item.buildingId == this.bll.form.building);
  }

  async showFirmwares() {
    this.bll.form.firmware = '';
    this.bll.getFirmwares(this.bll.form.client, 'Gateway');
    this.bll.assets.gateways = await this.bll.getGatewaysOfClient(this.bll.form.client, this.bll.form.floors.join(','));
  }


  deploy() {

    this.bll.updateGatewaysOfClient(this.bll.form.client, this.bll.form.floors.join(','), this.bll.assets.firmwares.find(i => i.FirmwareId == this.bll.form.firmware).FirmwareLocation);

    this.isDeployed = true;
    this.bll.assets.gateways.forEach(item => {
      item.inProgress = true;
    });

    let updateCount = 0;
    this.counters = setInterval((async function () {

      let gateways = await this.bll.getGatewaysOfClient(this.bll.form.client, this.bll.form.floors.join(','));

      this.bll.assets.gateways.forEach(item => {
        let newFirmware = gateways.find(i => i.GatewayId == item.GatewayId).firmware;
        if (item.inProgress && newFirmware && newFirmware != item.firmware) {
          item.inProgress = false;
          item.firmware = newFirmware;
          updateCount++;
        }
        if (updateCount >= gateways.length) {
          clearInterval(this.counters);
        }
      });

    }).bind(this), 10000);

    this.isTimerRunning = true;
  }

  isInProgress(index) {
    return this.bll.assets?.gateways[index]?.inProgress;
  }

  getTimeInWord(d) {
    d = Number(d);
    var h = Math.floor(d / 3600);
    var m = Math.floor(d % 3600 / 60);
    var s = Math.floor(d % 3600 % 60);

    var hDisplay = h > 0 ? h + (h == 1 ? " hr, " : " hrs, ") : "";
    var mDisplay = m > 0 ? m + (m == 1 ? " min, " : " mins, ") : "";
    var sDisplay = s > 0 ? s + (s == 1 ? " sec" : " secs") : "";
    return hDisplay + mDisplay + sDisplay;
  }


  formatDate(value: string): string {
    return this.moment(value).format('MM-DD-YYYY HH:mm:ss');
  }

  ngOnDestroy(): void {
    if (this.counters) {
      clearInterval(this.counters);
    }
  }

}
