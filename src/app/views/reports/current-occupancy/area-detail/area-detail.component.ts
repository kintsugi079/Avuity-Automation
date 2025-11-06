import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule, PopoverController } from '@ionic/angular';
import { celsiusToFahrenheit, isNumeric } from '../../../../utils/utils';
import { layer } from '../current-occupancy.model';

@Component({
  standalone: true,
  selector: 'app-area-detail',
  templateUrl: './area-detail.component.html',
  styleUrls: ['./area-detail.component.scss'],
  imports: [
    CommonModule,
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule
  ]
})
export class AreaDetailComponent {

  @Input() layer!: layer;

  @Input() tempInF!: boolean;

  get areaName(): string {
    return this.layer.data?.areaName;
  }

  get occupancy(): number {
    return this.layer.occupancy || 0;
  }

  get temperatureText(): string {
    const temp = this.layer.temperature || 0;
    if (!isNumeric(temp)) {
      return temp;
    }
    if (!this.tempInF) {
      return `${temp} °C`;
    }
    const tempF = temp ? celsiusToFahrenheit(+temp) : temp;
    return `${tempF} °F`;
  }

  get humidity(): number {
    return this.layer.humidity || 0;
  }

  get sound(): number {
    return this.layer.sound || 0;
  }

  get light(): number {
    return this.layer.light || 0;
  }

  get sensorStatus(): number {
    return this.layer.sensorStatus;
  }

  get sensorStatusMessage(): string {
    if (this.layer.data?.is_sensor_down) {
      return 'Down';
    }
    return this.layer.sensorStatusMessage;
  }

  constructor(private popoverController: PopoverController) {
    // Do nothing
  }

  closePopover(): void {
    this.popoverController.dismiss();
  }

}
