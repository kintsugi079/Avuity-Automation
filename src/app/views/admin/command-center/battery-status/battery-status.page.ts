import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { BasePage } from '../../../../commons/base.page';
import { BatteryStatusdBll } from './battery-status.bll';

@Component({
  standalone: true,
  selector: 'app-battery-status',
  templateUrl: './battery-status.page.html',
  styleUrls: ['./battery-status.page.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatDividerModule,
    MatIconModule,
    MatTableModule
  ],
  providers: [BatteryStatusdBll]
})
export class BatteryStatusPage extends BasePage implements OnInit {

  isLoading: boolean;

  tooltipSection1: number;

  constructor(public bll: BatteryStatusdBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.bll.getBatteryStatus();
  }

  manageTooltip(event: any, el: any): void {
    if (event === 'hoverOn') {
      if (el === 'section-1') {
        this.tooltipSection1 = 1;
      }
    } else if (event === 'hoverOut') {
      if (el === 'section-1') {
        this.tooltipSection1 = 0;
      }
    }
  }

  private merge(a: any, b: any, i: number = 0): any[] {
    return a.slice(0, i).concat(b, a.slice(i));
  }

  loadSensorTableData(node: any): void {
    if (node.level == 4) {
      return;
    }
    let nodeIndex = this.bll.batteryTable.sensorTotalData.findIndex(i => i.uid == node.uid) + 1;
    node.expanded = !node.expanded;
    let data = null;
    if (node.id == 'client') {
      data = this.bll.countDataByType([], 'client', '', '', 1);
    } else if (node.level == 1) {
      data = this.bll.countDataByType([], 'locationName', 'client', node.id, 2, node.client);
    } else if (node.level == 2) {
      data = this.bll.countDataByType([], 'buildingName', 'locationName', node.id, 3, node.client);
    } else if (node.level == 3) {
      data = this.bll.countDataByType([], 'floorName', 'buildingName', node.id, 4, node.client);
    }

    if (node.expanded) {
      this.bll.batteryTable.sensorTotalData = this.merge(this.bll.batteryTable.sensorTotalData, data, nodeIndex);
      this.bll.batteryTable.sensorTotalData = [...this.bll.batteryTable.sensorTotalData];
    } else {
      let lastIndex = this.bll.batteryTable.sensorTotalData.findIndex((item, index) => { return item.level == node.level && index > nodeIndex });
      if (lastIndex <= 0) {
        lastIndex = this.bll.batteryTable.sensorTotalData.findLastIndex((item, index) => { return item.level > node.level && index >= nodeIndex }) + 1;
      }
      this.bll.batteryTable.sensorTotalData.splice(nodeIndex, lastIndex - nodeIndex);
      this.bll.batteryTable.sensorTotalData = [...this.bll.batteryTable.sensorTotalData];
    }
  }

  gotoSensorMap(client: string, buildingId: string, floorId: string): void {
    let url = `https://${client}.avuity.com/VuSpace2/#/sensor-map`;
    if (buildingId) {
      url += '?buildingId=' + buildingId;
    }
    if (floorId) {
      url += '&floorId=' + floorId;
    }
    window.open(url, '_blank');
  }

  gotoSensorDetail(client: string, NetworkId: string = '', SensorTypeId: string): void {
    const baseUrl = location.hostname == 'localhost' ? 'http://localhost:8100' : `https://${client}.avuity.com/VuSpace2`;
    let url = `${baseUrl}/#/sensors?SensorTypeId=${SensorTypeId}&battery=1`;
    if (NetworkId) {
      url += '&NetworkId=' + NetworkId;
    }
    window.open(url, '_blank');
  }

}
