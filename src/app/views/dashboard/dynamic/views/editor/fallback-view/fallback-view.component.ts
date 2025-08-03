import { Component, Injector } from '@angular/core';
import { ViewComponent } from '../view.component';

@Component({
  standalone: false,
  selector: 'fallback-view',
  templateUrl: './fallback-view.component.html',
  styleUrls: ['./fallback-view.component.scss'],
  host: {
    '[id]': 'configId',
    '(pointerup)': 'onClick($event)',
    '(dblclick)': 'onDblClick($event)',
    '[class.selection]': 'highlight'
  }
})
export class FallbackViewComponent extends ViewComponent {

  get viewType(): string {
    return this.config.source?.type;
  }

  constructor(injector: Injector) {
    super(injector);
  }

}
