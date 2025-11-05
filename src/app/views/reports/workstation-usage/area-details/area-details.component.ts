import { Component, Input } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { IonicModule, PopoverController } from '@ionic/angular';

@Component({
  standalone: true,
  selector: 'app-area-details',
  templateUrl: './area-details.component.html',
  styleUrls: ['./area-details.component.scss'],
  imports: [
    IonicModule,
    MatButtonModule,
    MatDividerModule,
    MatIconModule
  ]
})
export class AreaDetailsComponent {

  @Input() area: any;

  constructor(private popoverController: PopoverController) {
    // noop
  }

  closePopover(): void {
    this.popoverController.dismiss();
  }

}
