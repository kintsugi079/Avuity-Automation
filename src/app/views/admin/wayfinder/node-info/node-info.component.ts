import { Component, OnInit, Input } from '@angular/core';
import { PopoverController } from '@ionic/angular';
import { CommonModule } from '@angular/common';


@Component({
  standalone: false,
  selector: 'app-node-info',
  templateUrl: './node-info.component.html',
  styleUrls: ['./node-info.component.scss']
})
export class NodeInfoComponent implements OnInit {

  @Input() entryId
  @Input() type:string

  constructor(
    private popoverController: PopoverController
  ) { }

  ngOnInit(): void {
    //Capitalize first letter
    this.type = this.type?.charAt(0).toUpperCase() + this.type?.slice(1);
    
    if(this.type==='EntryElevator'){
      this.type = 'Entry Elevator'
    }else if(this.type==='ExitElevator'){
      this.type = 'Exit Elevator'
    }else if(this.type==='EntryStairs'){
      this.type = 'Entry Stairs'
    }else if(this.type==='ExitStairs'){
      this.type = 'Exit Stairs'
    }
  }

  closePopover(){
    this.popoverController.dismiss()
  }

}
