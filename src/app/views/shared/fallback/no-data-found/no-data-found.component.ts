import { coerceBooleanProperty } from '@angular/cdk/coercion';
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';

@Component({
  standalone: true,
  selector: 'no-data-found',
  templateUrl: './no-data-found.component.html',
  styleUrls: ['./no-data-found.component.scss'],
  imports: [CommonModule]
})
export class NoDataFoundComponent {

  @Input() message: string = 'No Data';

  @Input('hideImage') set _hideImage(value: any) {
    this.hideImage = coerceBooleanProperty(value);
  }

  @Input('showBorder') set _showBorder(value: any) {
    this.showBorder = coerceBooleanProperty(value);
  }

  hideImage: boolean;

  showBorder: boolean;

  constructor() {
    // Do nothing
  }

}
