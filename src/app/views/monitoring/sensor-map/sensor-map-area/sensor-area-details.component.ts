import { Component, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  standalone: false,
  selector: 'sensor-area-details',
  templateUrl: './sensor-area-details.component.html',
  styleUrls: ['./sensor-area-details.component.scss']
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
