import { Component, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  standalone: false,
  selector: 'app-booking-area-details',
  templateUrl: './booking-area-details.component.html',
  styleUrls: ['./booking-area-details.component.scss']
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
