import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule, NavParams, PopoverController } from '@ionic/angular';
import { ApiService } from '../../../../services/api/api.service';

@Component({
  standalone: true,
  selector: 'app-sensor-message',
  templateUrl: './sensor-message.component.html',
  styleUrls: ['./sensor-message.component.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule
  ]
})
export class SensorMessageComponent implements OnInit {

  @Input() sensor: any;

  showAll: boolean = false;

  isLoading: boolean = true;

  sensorMessages: any[] = [];

  markers: any[] = [];

  constructor(
    public params: NavParams,
    private popoverController: PopoverController,
    private apiService: ApiService) {
    // noop
  }


  ngOnInit(): void {
    this.fetchRecentMessages();
    this.markers = this.params.get('markers');
  }

  closePopover(): void {
    this.popoverController.dismiss();
  }

  fetchRecentMessages(): void {
    const url = `sensor/get-last-logs?SensorId=${this.sensor.layerName}`;
    this.apiService.get(url).subscribe({
      next: (data) => {
        this.sensorMessages = data.items;
        this.sensorMessages.forEach(m => {
          m.isVisible = this.markers.find(marker => {
            const markerData = marker.get('data');
            if (markerData && markerData.ts == m.ts) {
              return marker;
            }
          }) ? true : false;
        });
        this.showAll = this.sensorMessages.length > 0 && this.sensorMessages.filter(m => m.isVisible).length == this.sensorMessages.length;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error fetching recent messages:', error);
      }
    });
  }

  showLog(message) {
    message.isVisible = !message.isVisible;
    this.sensorMessages = [...this.sensorMessages];
    this.params.get('parent').showLog(message);
  }

  showAllLog(_event: any) {
    this.showAll = !this.showAll;
    this.sensorMessages.forEach(m => { m.isVisible = this.showAll });
    this.sensorMessages = [...this.sensorMessages];
    this.sensorMessages.forEach(message => {
      this.params.get('parent').showLog(message);
    });
  }
}
