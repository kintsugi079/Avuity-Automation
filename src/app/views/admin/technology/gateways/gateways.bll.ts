import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Gateway, GatewayVM, GatewaysResponse, Network, QueryParams } from './gateways.model';

interface GatewayType {
  key: string;
  value: string;
}

interface IsMonitored {
  key: string;
  value: string;
}

@Injectable()
export class GatewaysBll extends BaseBll {

  gateways: GatewayVM[]; // all data

  allowedLocations: string[] = [];

  exporting: boolean;

  networks: Network[] = [];

  gatewayTypes: GatewayType[] = []; // Array to store key-value pairs

  isMonitored: IsMonitored[] = [];

  gatewayStatus: { key: string, value: string }[] = [];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private gatewaysSubject = new Subject<GatewaysResponse>();
  public gateways$ = this.gatewaysSubject.asObservable();

  private networksSubject = new Subject<Network[]>();
  public networks$ = this.networksSubject.asObservable();

  private gatewayTypesSubject = new Subject<GatewayType[]>();
  public gatewayTypes$ = this.gatewayTypesSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadGateways(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('gateway?', params);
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
      }), isExport ? 'gatewaysExportSub' : 'gatewaysSub');
  }

  loadAssets(): void {
    this.loadingSubject.next(true);
    const url: string = 'gateway/assets';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }

          // Check if res and res.items exist before processing
          const networks: Network[] = res?.items?.networks || [];
          this.networks.push(...networks); // Safely push to initialized array
          this.networksSubject.next(this.networks);

          const gatewayTypes = res?.items?.gatewayTypes || {};

          // Convert gatewayTypes object to an array of objects with string type
          this.gatewayTypes = Object.entries(gatewayTypes).map(([key, value]) => ({ key, value: String(value) }));
          this.gatewayTypesSubject.next(this.gatewayTypes);

          const isMonitored = res?.items?.isMonitored || {};

          // Convert isMonitored object to an array of objects with string type
          this.isMonitored = Object.entries(isMonitored).map(([key, value]) => ({ key, value: String(value) }));
          this.isMonitored.unshift({ key: '', value: 'Select' });

          // Map Gateway Status to key-value pair for dropdown
          this.gatewayStatus = res?.items?.gatewayStatus.map(status => ({
            key: status.StatusId,
            value: status.message
          }));

          this.gatewayStatus.unshift({ key: '', value: 'Select' });
        },
        error: this.errorFn
      }), 'assetsSub');
  }

  deleteGateway(gateway: Gateway, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'gateway/delete';
    const formData = new FormData();
    formData.append('GatewayId', gateway.GatewayId);
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
      }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          if (onDelete) {
            onDelete();
          }
        },
        error: this.errorFn
      }), 'gatewayDeleteSub');
  }
}
