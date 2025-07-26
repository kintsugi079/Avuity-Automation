import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';

@Injectable()
export class GatewayStatusBll extends BaseBll {

  // Array of columns i.e. 'floor' and AvailabilityGroupIds
  gatewaysArray: any[] = [];

  dataBuildings: any = {};

  buildingsArray: any[] = [];

  errorMessage: string;

  get dataSource(): any[] {
    return this.dataBuildings.items || [];
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private gateways = new Subject<any>();
  public gateways$ = this.gateways.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  getGateways(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `vuai-gateway/status`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.gatewaysArray = res.items.map((x: any) => {
            return {
              'GatewayID': x.GatewayId,
              'NetworkID': x.NetworkId,
              'Location/Building/Floor': x.locationName + ' / ' + x.buildingName + ' / ' + x.floorName,
              'LastMessage': x.lastMessage,
              'LastLog': x.lastLogTs
            };
          });
          this.gateways.next(this.gatewaysArray);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'dataSub');
  }

  updateGateways(gatewaysList: any): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('gateways', gatewaysList);

    let url: string = `gateway/update-status`
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false)
        this.getGateways()
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Gateways Status Successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'updateStatusSub');
  }

  transform(data: any[], filterProperty: string, filter: string): any[] {
    const filterValue = filter.toLowerCase();
    return filterValue
      ? data.filter(item => item[filterProperty].toLowerCase().includes(filterValue))
      : data;
  }

  sort(sortProperty: string) {
    const sorted_data = this.buildingsArray
    return sorted_data
      ? sorted_data.sort((a, b) => a[sortProperty].localeCompare(b[sortProperty]))
      : sorted_data;
  }

}
