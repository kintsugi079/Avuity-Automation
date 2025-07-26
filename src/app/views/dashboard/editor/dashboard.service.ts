import { Injectable, Injector } from '@angular/core';
import { Subject } from 'rxjs';
import { DashboardService as CoreDashboardService } from '../dashboard.service';
import { ILayout as Layout } from '../dynamic/models/layout';

@Injectable()
export class DashboardService extends CoreDashboardService {

  private configSubject = new Subject<Layout>();
  config$ = this.configSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  emitLayout(layout: Layout): void {
    this.configSubject.next(layout);
  }

  addLayout(_data: any): void {
    // Do nothing
  }

}
