import { Component, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';

@Component({
  standalone: false,
  selector: 'app-area-details',
  templateUrl: './area-details.component.html',
  styleUrls: ['./area-details.component.scss']
})
export class AreaDetailsComponent {

  @Input() area: any;

  constructor(private popover: PopoverController) {
    // noop
  }

  closePopover(): void {
    this.popover.dismiss();
  }

}
