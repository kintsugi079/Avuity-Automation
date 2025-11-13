import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { IonicModule } from '@ionic/angular';
import { MatDateRangeModule } from '../../../../views/shared/fields/material/date-range/date-range.module';
import { DownGatewaysModalPage } from '../../../components/down-gateways-modal/down-gateways-modal.page';
import { ModalPanelModule } from '../../../modals/modal-panel/modal-panel.module';
import { BaseReport } from '../../../reports/base.report';
import { ClientDashboardBll } from './client-dashboard.bll';

@Component({
  standalone: true,
  selector: 'app-client-dashboard',
  templateUrl: './client-dashboard.page.html',
  styleUrls: ['./client-dashboard.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    MatDividerModule,
    MatIconModule,
    MatSelectModule,
    MatTableModule,
    ModalPanelModule,
    MatDateRangeModule,
    DownGatewaysModalPage
  ],
  providers: [ClientDashboardBll]
})
export class ClientDashboardPage extends BaseReport implements OnInit {

  @ViewChild(DownGatewaysModalPage) private downGateways!: DownGatewaysModalPage;

  isLoading: boolean;

  isNotesLoading: boolean;

  showToolTip: boolean = false;

  openModal: boolean = false;

  constructor(public bll: ClientDashboardBll) {
    super(bll);
  }

  ngOnInit(): void {
    this.addSubscription(this.bll.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.bll.isNotesLoading$.subscribe(x => this.isNotesLoading = x));
    this.bll.getSensorStatus();
  }

  private merge(a: any, b: any, i: number = 0): any[] {
    return a.slice(0, i).concat(b, a.slice(i));
  }

  loadSensorTableData(node: any): void {
    if (node.level == 4) {
      return;
    }
    let nodeIndex = this.bll.sensorTable.sensorTotalData.findIndex(i => i.uid == node.uid) + 1;
    node.expanded = !node.expanded;
    let data = null;

    if (node.id == 'client') {
      data = this.bll.countDataByType([], 'client', '', '', 1, node.client);
    } else if (node.level == 1) {
      data = this.bll.countDataByType([], 'locationName', 'client', node.id, 2, node.client);
    } else if (node.level == 2) {
      data = this.bll.countDataByType([], 'buildingName', 'locationName', node.id, 3, node.client);
    } else if (node.level == 3) {
      data = this.bll.countDataByType([], 'floorName', 'buildingName', node.id, 4, node.client);
    }

    if (node.expanded) {
      this.bll.sensorTable.sensorTotalData = this.merge(this.bll.sensorTable.sensorTotalData, data, nodeIndex);
      this.bll.sensorTable.sensorTotalData = [...this.bll.sensorTable.sensorTotalData];
    } else {
      let lastIndex = this.bll.sensorTable.sensorTotalData.findIndex((item, index) => { return item.level == node.level && index > nodeIndex });
      if (lastIndex <= 0) {
        lastIndex = this.bll.sensorTable.sensorTotalData.findLastIndex((item, index) => { return item.level > node.level && index >= nodeIndex }) + 1;
      }
      this.bll.sensorTable.sensorTotalData.splice(nodeIndex, lastIndex - nodeIndex);
      this.bll.sensorTable.sensorTotalData = [...this.bll.sensorTable.sensorTotalData];
    }
  }

  loadSensorNotesTableData(node: any): void {
    let nodeIndex = this.bll.sensorNotesTableData.findIndex(i => i.uid == node.uid) + 1;
    node.expanded = !node.expanded;

    if (node.expanded) {
      this.bll.sensorNotesTableData = this.merge(this.bll.sensorNotesTableData, node.children, nodeIndex);
      this.bll.sensorNotesTableData = [...this.bll.sensorNotesTableData];
    } else {
      let lastIndex = this.bll.sensorNotesTableData.findIndex((item, index) => { return item.level == node.level && index > nodeIndex });
      if (lastIndex <= 0) {
        lastIndex = nodeIndex + node.children.length + 1;
      }
      this.bll.sensorNotesTableData.splice(nodeIndex, lastIndex - nodeIndex);
      this.bll.sensorNotesTableData = [...this.bll.sensorNotesTableData];
    }
  }

  choosedDate(event: any): any {
    if (event.startDate) {
      this.bll.dateRange.from = event.startDate.format('YYYY-MM-DD');
      this.bll.dateRange.to = event.endDate.format('YYYY-MM-DD');
    }
  }

  mouseleave(_index: number): void {
    this.showToolTip = false;
  }

  mouseover(_index: number): void {
    this.showToolTip = true;
  }

  showDownSensors(node, type): void {
    if ((type.gatewayType || type.sensorType) && node.FloorId && node[type.gatewayType ? type.gatewayType : type.sensorType].downCount > 0) {
      node.gatewayType = type.gatewayType;
      node.sensorType = type.sensorType;
      this.openModal = true;
      this.downGateways.loadDownGateways(node);
    }
  }

  async gotoSensorMap(client, buildingId, floorId) {
    let url = 'https://' + client + '.avuity.com/VuSpace2/#/sensor-map';
    if (buildingId) {
      url += '?buildingId=' + buildingId;
    }
    if (floorId) {
      url += '&floorId=' + floorId;
    }
    window.open(url, '_blank');
  }

  async gotoSensorDetail(client, type, floorId) {
    let url = 'https://' + client + '.avuity.com/VuSpace2/#/down-sensors';
    if (type) {
      url += '?sensortype=' + type;
    }
    if (floorId) {
      url += '&floorid=' + floorId;
    }
    window.open(url, '_blank');
  }

  gotoGatewayDetail(client, type, floorId): void {
    let url = 'https://' + client + '.avuity.com/VuSpace2/#/down-gateways';
    if (type) {
      url += '?gatewaytype=' + type;
    }
    if (floorId) {
      url += '&floorid=' + floorId;
    }
    window.open(url, '_blank');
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
