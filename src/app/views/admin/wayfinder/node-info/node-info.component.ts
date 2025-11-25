import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { IonicModule, PopoverController } from '@ionic/angular';

@Component({
  standalone: true,
  selector: 'app-node-info',
  templateUrl: './node-info.component.html',
  // styleUrls: ['./node-info.component.scss'],
  imports: [
    CommonModule,
    IonicModule
  ]
})
export class NodeInfoComponent implements OnInit {

  @Input() entryId: any;

  @Input() type: string

  constructor(private popoverController: PopoverController) {
    // noop
  }

  ngOnInit(): void {
    // Capitalize first letter
    this.type = this.type?.charAt(0).toUpperCase() + this.type?.slice(1);
    if (this.type === 'EntryElevator') {
      this.type = 'Entry Elevator';
    } else if (this.type === 'ExitElevator') {
      this.type = 'Exit Elevator';
    } else if (this.type === 'EntryStairs') {
      this.type = 'Entry Stairs';
    } else if (this.type === 'ExitStairs') {
      this.type = 'Exit Stairs';
    }
  }

  closePopover(): void {
    this.popoverController.dismiss()
  }

}
