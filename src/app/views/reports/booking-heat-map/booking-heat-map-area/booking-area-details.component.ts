import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { IonicModule, PopoverController } from '@ionic/angular';

@Component({
  standalone: true,
  selector: 'app-booking-area-details',
  templateUrl: './booking-area-details.component.html',
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class BookingAreaDetailsComponent {

  @Input() selectedArea: any;

  constructor(private popoverController: PopoverController) {
    // noop
  }

  closeModal() {
    if (this.popoverController) {
      this.popoverController.dismiss();
    }
  }

}
