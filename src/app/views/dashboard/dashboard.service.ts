import { Injectable, Injector, ViewContainerRef } from '@angular/core';
import { finalize, Subject, take } from 'rxjs';
import { BaseService } from '../../commons/base.service';
import { toBoolean } from '../../utils/utils';
import { ILayout, Layout } from './dynamic/models/layout';
import { View } from './dynamic/models/views/view';
import { getComponentRef } from './dynamic/views/component-factory';

@Injectable()
export class DashboardService extends BaseService {

  private host!: ViewContainerRef;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  setHost(host: ViewContainerRef): void {
    this.host = host;
  }

  loadLayout(id: string): void {
    this.loadingSubject.next(true);
    let url: string;
    if (id) {
      url = `dashboard-config?DashboardConfigId=${id}`;
    } else {
      url = 'dashboard-config?isExpand=1&isDefault=1';
    }
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            let items: any[] = res?.items || [];
            if (!items?.length) {
              this.showMessage('Layout not found', 'error');
              return;
            }
            items = items.map(x => {
              return {
                id: x.DashboardConfigId,
                name: x.Name,
                data: x.Data,
                isDefault: toBoolean(x.isDefault)
              }
            });
            const layout = new Layout(items[0]);
            this.emitLayout(layout);
            this.addLayout(layout.data); // add to host
          },
          error: this.errorFn
        })
    );
  }

  emitLayout(_layout: ILayout): void {
    // Do nothing
  }

  addLayout(view: View): void {
    if (!this.host) return;
    if (this.host.length) {
      this.host.clear();
    }
    const componentRef = getComponentRef(this.host, view.type);
    componentRef.instance.config = view;
    this.host.insert(componentRef.hostView);
  }

}
