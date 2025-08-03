import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA } from '@angular/material/dialog';

interface DialogData {
  touring: boolean;
}

@Component({
  standalone: false,
  selector: 'hotkeys',
  templateUrl: './hotkeys.component.html',
  styleUrls: ['./hotkeys.component.scss']
})
export class HotkeysComponent {

  get touring(): boolean {
    return this.data?.touring;
  }

  constructor(@Inject(MAT_DIALOG_DATA) public data: DialogData) {
    // Do nothing
  }

}