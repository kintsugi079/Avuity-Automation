import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { DownGatewaysResponse, GatewayType, QueryParams } from './down-gateways.model';

@Injectable()
export class DownGatewaysBll extends BaseBll {

  allowedLocations: string[] = [];

  exporting: boolean;

  gatewayTypes: GatewayType[] = [{ gatewayTypeName: 'Select Type' }, { GatewayTypeId: 'pir', gatewayTypeName: 'pir' }, { GatewayTypeId: 'vuai', gatewayTypeName: 'vuai' }];

  private loadingSubject = new Subject<boolean>();

  public isLoading$ = this.loadingSubject.asObservable();

  private gatewaysSubject = new Subject<DownGatewaysResponse>();

  public gateways$ = this.gatewaysSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadDownGateways(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('gateway/down-gateways?', params);
    const isExport = params.is_export == 1;
    if (isExport) {
      this.exporting = true;
    }
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
        if (isExport) {
          this.exporting = false;
        }
      }))
      .subscribe({
        next: (response: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.gatewaysSubject.next({ response, isExport });
        },
        error: this.errorFn
      }), isExport ? 'areasExportSub' : 'areasSub');
  }


}
