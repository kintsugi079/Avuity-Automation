import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { IonicModule, ModalController } from '@ionic/angular';
import { BehaviorSubject, take } from 'rxjs';
import { ApiService } from '../../../../services/api/api.service';
import { DeviceService } from '../../../../services/device/device.service';

@Component({
  standalone: true,
  selector: 'app-motion-zone-edit',
  templateUrl: './motion-zone-edit.component.html',
  styleUrls: ['./motion-zone-edit.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    IonicModule
  ]
})
export class MotionZoneEditComponent implements OnInit {

  @Input() sensorId: string;
  @Input() areaId: string = '';
  @Input() motionZoneId: string;
  @Input() motionZoneName: string;
  @Input() geometry: any;
  @Input() areas: any[];
  @Input() associatedAreas: string;
  @Input() onSaveMotionZone: Function;

  isMobileDevice: boolean;

  isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);

  constructor(
    private api: ApiService,
    private device: DeviceService,
    private modalController: ModalController
  ) {
    this.isMobileDevice = this.device.isMobile();
  }

  ngOnInit(): void {
    this.isLoading.next(false);
  }

  async saveMotionZone() {
    this.isLoading.next(true);
    //this.saveInprogress = true;
    const coordinates = this.geometry.geometry.coordinates[0].map(e => [e[1], e[0]]);
    const layerType = this.isRectangle(coordinates.slice(1)) ? 'rectangle' : this.geometry.geometry.type.toLowerCase();
    coordinates.push(coordinates.shift());
    var bodyFormData = new FormData();

    bodyFormData.append('motionZoneName', this.motionZoneName);
    bodyFormData.append('areaid', this.areaId);
    bodyFormData.append('geometry', JSON.stringify(this.geometry));
    bodyFormData.append('SensorId', this.sensorId);
    bodyFormData.append('layerType', layerType);

    if (layerType == 'rectangle') {
      bodyFormData.append('layerLatLng', `LatLng(${Number(coordinates[1][0]).toFixed(5)}, ${Number(coordinates[1][1]).toFixed(5)})`);
      bodyFormData.append('layerBounds', `LatLng(${Number(coordinates[3][0]).toFixed(5)}, ${Number(coordinates[3][1]).toFixed(5)})`);
    } else {
      bodyFormData.append('layerBounds', '""');
      bodyFormData.append('layerLatLng', `LatLng(${coordinates.map(e => e.join(', ')).join('),LatLng(')})`);
    }

    let url: string = `motion-zone-report/create-update`;
    if (this.motionZoneId) {
      url += '?id=' + this.motionZoneId;
    }
    this.api.post(url, bodyFormData).pipe(take(1)).subscribe((res) => {
      this.isLoading.next(false);
      this.onSaveMotionZone({ areaId: this.areaId });
      this.modalController.dismiss(true);
      //this.toast.presentToast('updated successfully',2000);
    }), (err) => {
      this.isLoading.next(false);
    }
    /*createUpdateMotionZone(this.editForm.motionZoneId , bodyFormData).then((function(){
        this.saveInprogress = false;
        this.$modals['editModal'+this.sensorId.replace(/:/g, '-')+this.areaId].$hide();
        this.$emit('onSaveMotionZone', this.sensorId);
        this.editForm = {};
    }).bind(this));*/
  }


  async removeMotionZone() {
    this.isLoading.next(true);

    let url = 'motion-zone-report/delete-motion-zone';
    if (this.motionZoneId) {
      url += '?id=' + this.motionZoneId;
    }
    this.api.get(url).pipe(take(1)).subscribe((res) => {
      this.isLoading.next(false);
      this.onSaveMotionZone({ areaId: this.areaId });
      this.modalController.dismiss(true);
      //this.toast.presentToast('updated successfully',2000);
    }), (err) => {
      this.isLoading.next(false);
    }
    /*deleteMotionZone(this.motionZone.MotionZoneId).then((function(){
        this.$modals['editModal'+this.sensorId.replace(/:/g, '-')+this.areaId].$hide();
        this.$emit('onSaveMotionZone', this.sensorId);
    }).bind(this));*/
  }

  isRectangle(coordinates) {
    if (coordinates.length != 4) {
      return false;
    }
    const [x1, y1] = coordinates[0];
    const [x2, y2] = coordinates[1];
    const [x3, y3] = coordinates[2];
    const [x4, y4] = coordinates[3];
    // Euclidean distance
    const A = Math.pow(x1 - x2, 2) + Math.pow(y1 - y2, 2);
    const B = Math.pow(x2 - x3, 2) + Math.pow(y2 - y3, 2);
    const C = Math.pow(x3 - x4, 2) + Math.pow(y3 - y4, 2);
    const D = Math.pow(x1 - x4, 2) + Math.pow(y1 - y4, 2);
    return A + B === C + D;
  }

  closeModal(): void {
    this.areaId = '';
    this.modalController.dismiss(true);
  }

}
