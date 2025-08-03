import { Component, Injector } from '@angular/core';
import { Unknown } from '../../models/views/unknown';
import { ViewComponent } from '../view.component';

@Component({
  standalone: false,
  selector: 'fallback-view',
  templateUrl: './fallback-view.component.html',
  styleUrls: ['./fallback-view.component.scss']
})
export class FallbackViewComponent extends ViewComponent<Unknown> {

  get viewType(): string {
    return this.config.source?.type;
  }

  constructor(injector: Injector) {
    super(injector);
  }

}
