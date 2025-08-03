import { Component, OnInit, ViewChild, ViewContainerRef } from '@angular/core';
import { RoutePage } from '../../commons/route.page';
import { DashboardService } from './dashboard.service';

@Component({
  standalone: false,
  selector: 'dashboard',
  templateUrl: './dashboard.component.html',
  providers: [DashboardService],
  host: {
    'class': 'flex flex-col flex-grow w-full'
  }
})
export class DashboardComponent extends RoutePage implements OnInit {

  @ViewChild('host', { read: ViewContainerRef, static: true }) host!: ViewContainerRef;

  isLoading: boolean;

  get pageTitle(): string {
    return 'Dashboard';
  }

  constructor(protected dashboard: DashboardService) {
    super();
  }

  ngOnInit(): void {
    this.dashboard.setHost(this.host);
    this.addSubscription(this.dashboard.isLoading$.subscribe(x => this.isLoading = x));
    this.addSubscription(this.dashboard.route.queryParams.subscribe(params => {
      const id: string = params['layout'];
      this.dashboard.loadLayout(id);
    }));
  }

  protected onDestroy(): void {
    if (this.host?.length) {
      this.host.clear();
    }
    super.onDestroy();
  }

}
