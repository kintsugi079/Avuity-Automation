import { CdkDragDrop } from '@angular/cdk/drag-drop';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { DashboardComponent as CoreDashboardComponent } from '../dashboard.component';
import { ILayout as Layout } from '../dynamic/models/layout';
import { ViewType } from '../dynamic/models/view-type';
import { View } from '../dynamic/models/views/view';
import { DashboardService } from './dashboard.service';

@Component({
  standalone: false,
  selector: 'dashboard',
  templateUrl: './dashboard.component.html',
  providers: [DashboardService]
})
export class DashboardComponent extends CoreDashboardComponent {

  View = ViewType;

  @Input() config: View;

  @Output('drop') drop$ = new EventEmitter<CdkDragDrop<View, View, any>>();

  @Output('config') config$ = new EventEmitter<Layout>();

  @Output('loading') loading$ = new EventEmitter<boolean>();

  constructor(protected dashboard: DashboardService) {
    super(dashboard);
  }

  ngOnInit(): void {
    super.ngOnInit();
    this.addSubscription(this.dashboard.isLoading$.subscribe(x => {
      this.loading$.emit(x);
    }));
    this.addSubscription(this.dashboard.config$.subscribe((layout: Layout) => {
      this.config = layout.data;
      this.config$.emit(layout);
    }));
  }

  drop(event: CdkDragDrop<View, View, any>): void {
    this.drop$.emit(event);
  }

}
