import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { ModalPanelModule } from '../../modals/modal-panel/modal-panel.module';
import { BaseReport } from '../../reports/base.report';
import { MatDateRangeModule } from '../../shared/fields/material/date-range/date-range.module';
import { DownGatewaysModalPage } from './down-gateways-modal/down-gateways-modal.page';
import { SensorStatusdBll } from './sensor-status.bll';

@Component({
  standalone: true,
  selector: 'app-sensor-status',
  templateUrl: './sensor-status.page.html',
  styleUrls: ['./sensor-status.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    IonicModule,
    MatDividerModule,
    MatIconModule,
    MatSelectModule,
    MatTableModule,
    ModalPanelModule,
    MatDateRangeModule,
    DownGatewaysModalPage
  ],
  providers: [SensorStatusdBll]
})
export class SensorStatusPage extends BaseReport implements OnInit {

  @ViewChild(DownGatewaysModalPage) private downGateways: DownGatewaysModalPage;

  showToolTip: boolean = false;

  openModal: boolean = false;

  constructor(public bll: SensorStatusdBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.bll.loadSensorStatus();
  }

  private merge(a: any, b: any, i: number = 0): any[] {
    return a.slice(0, i).concat(b, a.slice(i));
  }

  loadSensorTableData(node: any): void {
    if (node.level == 4) {
      return;
    }
    let nodeIndex = this.bll.sensorTable.sensorTotalData.findIndex(i => i.uid == node.uid);
    node.expanded = !node.expanded;
    let data = null;
    if (node.id == 'client') {
      data = this.bll.countDataByType([], 'locationName', '', '', 2);
    } else if (node.level == 2) {
      data = this.bll.countDataByType([], 'buildingName', 'locationName', node.id, 3);
    } else if (node.level == 3) {
      data = this.bll.countDataByType([], 'floorName', 'buildingName', node.id, 4);
    }

    if (node.expanded) {
      this.bll.sensorTable.sensorTotalData = this.merge(this.bll.sensorTable.sensorTotalData, data, nodeIndex + 1);
      this.bll.sensorTable.sensorTotalData = [...this.bll.sensorTable.sensorTotalData];
    } else {
      let lastIndex = this.bll.sensorTable.sensorTotalData.findIndex((item, index) => { return item.level <= node.level && index > nodeIndex });
      if (lastIndex <= 0) {
        lastIndex = this.bll.sensorTable.sensorTotalData.findLastIndex((item, index) => { return item.level > node.level && index >= nodeIndex }) + 1;
      }
      this.bll.sensorTable.sensorTotalData.splice(nodeIndex + 1, lastIndex - nodeIndex - 1);
      this.bll.sensorTable.sensorTotalData = [...this.bll.sensorTable.sensorTotalData];
    }
  }

  choosedDate(event) {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD')
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD')
    }
  }

  mouseleave(_index: number): void {
    this.showToolTip = false;
  }

  mouseover(_index: number): void {
    this.showToolTip = true;
  }

  async showDownSensors(node, type) {
    if ((type.gatewayType || type.sensorType) && node.FloorId) {
      node.gatewayType = type.gatewayType;
      node.sensorType = type.sensorType;
      this.openModal = true;
      this.downGateways.loadDownGateways(node);
    }
  }

  formatDate(value: string): string {
    return this.moment(value).format('MM-DD-YYYY HH:mm:ss');
  }

  formatNoteDate(value: string): string {
    return this._moment.utc(value).local().format('MM-DD-YYYY hh:mm A');
  }

  onModalDismissed(_event: any): void {
    this.openModal = false;
  }

}
