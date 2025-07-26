import { Component, Input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import Feature from 'ol/Feature';
import { take } from 'rxjs';
import { BaseMoment } from '../../../../../../commons/base.moment';
import { Property } from '../../../../../../commons/property';
import { baseUrl, evaluate, toAnciable } from '../../../../../../utils/utils';
import { getDefaultStyle } from '../map';
import { MapBll } from '../map.bll';
import { LayerContext, LayerData } from '../map.model';
import { SensorImageComponent } from '../sensor-image/sensor-image.component';
import { OverlayService } from './overlay.service';

@Component({
  standalone: false,
  selector: 'popup',
  templateUrl: './popup.component.html',
  styleUrls: ['./popup.component.scss']
})
export class PopupComponent extends BaseMoment {

  @Input() feature!: Feature;

  @Input() bll!: MapBll;

  @Input() ctx!: LayerContext;

  @Input() hideUpdateArea: boolean = false;

  layer: LayerData;

  detail: Property[];

  isLoading: boolean;

  Context = LayerContext;

  get hasDetail(): boolean {
    return this.detail?.length > 1;
  }

  get header(): Property | undefined {
    return this.detail && this.detail[0];
  }

  get heading(): string {
    const header = this.header;
    if (!header) {
      return '';
    }
    const label = header.label;
    const value = header.value;
    return `${label}${value ? ':' : ''} ${value || ''}`;
  }

  get headerValue(): string | undefined {
    return this.header?.value;
  }

  get overlay(): OverlayService {
    return this.bll.overlay;
  }

  get dialog(): MatDialog {
    return this.bll.dialog;
  }

  get count(): { [key: string]: number } {
    return this.bll?.count || {};
  }

  get sensorId(): string {
    return this.layer?.SensorId;
  }

  get gatewayId(): string {
    return this.layer?.GatewayId;
  }

  get refreshNeeded(): boolean {
    return this.feature.get('status') == 'refresh';
  }

  get canUpdateArea(): boolean {
    if (this.hideUpdateArea) {
      return false;
    }
    return this.bll.canUpdateArea;
  }

  get canManageSensor(): boolean {
    return this.bll.canManageSensor;
  }

  get canManageGateway(): boolean {
    return this.bll.canManageGateway;
  }

  get canManageImage(): boolean {
    return this.bll.canManageImage;
  }

  constructor() {
    super();
  }

  ngOnInit(): void {
    this.layer = this.feature.get('layer');
    this.createDetail();
  }

  private createDetail(): void {
    const l = this.layer;
    if (!l) return;
    const refresh = this.refreshNeeded;
    switch (this.ctx) {
      case LayerContext.Area:
        this.createAreaDetail(l);
        break;
      case LayerContext.Gateway:
        this.createGatewayDetail(l, refresh);
        if (refresh) {
          this.refreshGateway(l, this.feature);
        }
        break;
      case LayerContext.Sensor:
        this.createSensorDetail(l, refresh);
        if (refresh) {
          this.refreshSensor(l, this.feature);
        }
        break;
      case LayerContext.Undefined_Sensor:
        {
          const sensor = new Property('Sensor', 'Undefined Sensor');
          this.detail = [sensor];
        }
        break;
      default:
        console.warn(`Unknown layer context ${this.ctx}.`);
        {
          const guide = new Property('Guide', 'Right click to open context menu.');
          this.detail = [guide];
        }
        break;
    }
  }

  private createAreaDetail(l: LayerData): void {
    const area = new Property('areaName', 'Area', l.layerName || l.areaName);
    const areaType = new Property('areaTypeName', 'Area Type', evaluate(l.areaTypeName));
    const motionZone = new Property('motionZoneName', 'Motion Zones', evaluate(l.motionZoneName));
    const isTrafficArea = new Property('isTrafficArea', 'Traffic Area', toAnciable(l.isTrafficArea));
    const isVisible = new Property('isVisible', 'Visible', toAnciable(l.isVisible));
    const isBookable = new Property('isBookable', 'Bookable', toAnciable(l.isBookable));
    this.detail = [area, areaType, motionZone, isTrafficArea, isVisible, isBookable];
  }

  private createGatewayDetail(l: LayerData, raw?: boolean): void {
    const chnl = l.gatewayChannel ? Number(l.gatewayChannel) : '';
    const time = this.getLastLogTs(l.updatedTs);
    const gateway = new Property('GatewayId', 'Gateway', l.GatewayId);
    const gatewayName = new Property('gatewayName', 'Gateway Name', evaluate(l.gatewayName, raw));
    const gatewayType = new Property('gatewayType', 'Gateway Type', evaluate(l.gatewayType, raw));
    const count = new Property('count', 'Total', this.count[l.gatewayIP] || 0);
    const ip = new Property('gatewayIP', 'IP', evaluate(l.gatewayIP, raw));
    const channel = new Property('gatewayChannel', 'Channel', evaluate(chnl, raw));
    const lastLog = new Property('ts', 'Last Log', evaluate(time, raw));
    this.detail = [gateway, gatewayName, gatewayType, count, ip, channel, lastLog];
  }

  private createSensorDetail(l: LayerData, raw?: boolean): void {
    const time = this.getLastLogTs(l.lastLogTs);
    const sensor = new Property('SensorId', 'Sensor', l.SensorId);
    const sensorName = new Property('sensorName', 'Sensor Name', evaluate(l.sensorName, raw));
    const sensorType = new Property('SensorTypeName', 'Sensor Type', evaluate(l.SensorTypeName, raw));
    const lastLog = new Property('lastLogTs', 'Last Log', evaluate(time, raw));
    const status = new Property('status', 'Status', evaluate(l.statusMessage, raw));
    const ip = new Property('sensorIP', 'IP', evaluate(l.sensorIP, raw));
    const firmware = new Property('firmware', 'Firmware Version', evaluate(l.firmware, raw));
    this.detail = [sensor, sensorName, sensorType, lastLog, status, ip, firmware];
  }

  private refreshGateway(l: LayerData, f: Feature): void {
    this.isLoading = true;
    this.bll.loadGatewayData(l.GatewayId, (data: any) => {
      if (this.isDestroyed || !data) {
        return;
      }
      const gatewayType = data.gatewayType;
      l.updatedTs = data.updatedTs;
      l.gatewayName = data.gatewayName;
      l.gatewayType = gatewayType;
      if (gatewayType == 'vuai' && data.vuaiGateway) {
        l.gatewayChannel = data.vuaiGateway?.Channel;
        l.gatewayIP = data.vuaiGateway?.ip;
      }
      this.createGatewayDetail(l);
      f.unset('status');
    }, () => this.isLoading = false);
  }

  private refreshSensor(l: LayerData, f: Feature): void {
    this.isLoading = true;
    this.bll.loadSensorData(l.SensorId, (data: any) => {
      if (this.isDestroyed || !data) {
        return;
      }
      l.lastLogTs = data.lastLogTs;
      l.sensorName = data.sensorName;
      l.SensorTypeName = data.sensorTypeName;
      l.firmware = data.firmware;
      l.sensorIP = data.ip;
      l.statusMessage = data.sensorStatusMessages;
      this.createSensorDetail(l);
      f.unset('status');
    }, () => this.isLoading = false);
  }

  private getLastLogTs(ts: string): string {
    return ts ? this.utcToLocal(ts).format('MM-DD-YYYY hh:mm A') : '';
  }

  closePopover(event?: any): void {
    this.stopEvent(event);
    if (this.overlay) {
      this.overlay.close();
    }
  }

  editArea(): void {
    const bll = this.bll;
    const layer = this.layer;
    const feature = this.feature;
    const dialog = this.bll.editArea(layer);
    dialog.afterOpened()
      .pipe(take(1))
      .subscribe(() => {
        this.closePopover();
      });
    dialog.afterClosed()
      .pipe(take(1))
      .subscribe((result: any) => {
        if (!result) {
          return;
        }
        const l: LayerData = Object.assign({}, layer, result);
        l.layerName = result.areaName;
        feature.set('layer', l);
        const style = getDefaultStyle(feature);
        feature.setStyle(style);
        bll.markLayersDirty();
      });
  }

  viewGateway(): void {
    const url = `${baseUrl}/gateways/view-gateway/${this.gatewayId}`;
    window.open(url);
  }

  editGateway(): void {
    const url = `${baseUrl}/gateways/edit-gateway/${this.gatewayId}`;
    window.open(url);
  }

  viewSensor(): void {
    const url = `${baseUrl}/sensors/view-sensor/${this.sensorId}`;
    window.open(url);
  }

  editSensor(): void {
    const url = `${baseUrl}/sensors/edit-sensor/${this.sensorId}`;
    window.open(url);
  }

  showSensorLogs(): void {
    const url = `${baseUrl}/sensors/view-sensor/${this.sensorId}?anchor=logs`;
    window.open(url);
  }

  showSensorImage(): void {
    const url = `assets/sensor-image?SensorId=${this.sensorId}`;
    const data = { url, sensor: this.sensorId };
    this.dialog.open(SensorImageComponent, {
      data,
      minWidth: '300px',
      maxWidth: '100%',
      maxHeight: '100%',
      disableClose: true,
      panelClass: 'resize-dialog'
    });
  }

  onCopy(text: string): void {
    this.looseFocus();
    this.bll.toast.showSnackbar({
      message: `Copied ${text} to clipboard`,
      panelClass: 'success'
    });
  }

}
