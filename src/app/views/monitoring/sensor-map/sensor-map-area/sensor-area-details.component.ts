import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { IonicModule, PopoverController } from '@ionic/angular';

@Component({
  standalone: true,
  selector: 'sensor-area-details',
  templateUrl: './sensor-area-details.component.html',
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class SensorAreaDetailsComponent {

  @Input() selectedSensor: any;
  @Input() selectedArea: any;
  @Input() selectedGateway: any;
  @Input() selectedPirGateway: any;

  constructor(private popoverController: PopoverController) {
    // noop
  }

  closeModal() {
    if (this.popoverController) {
      this.popoverController.dismiss();
    }
  }

}
