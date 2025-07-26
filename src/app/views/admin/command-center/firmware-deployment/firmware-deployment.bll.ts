import { Injectable, Injector } from '@angular/core';
import { uniqBy } from 'lodash';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { LoadOptions } from './firmware-deployment.model';

@Injectable()
export class FirmwareDeploymentBll extends BaseBll {

  form = {deploymentType: 1,  client:'', building:'', floors:[], firmware : ''};

  assets = {
    clients : [], 
    buildings: [],
    floors: [],
    firmwares : [],
    gateways : []
  };
  assetData = [];


  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private dataSubject = new Subject<LoadOptions>();
  public data$ = this.dataSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadClientsAsset(clientId): void {
    this.loadingSubject.next(true);
    const url: string = 'firmware-deployment/get-assets?clientId='+clientId;
    this.addSubscription(this.api.get(url, true)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.assetData = res?.data || [];
          this.assets.buildings = uniqBy(this.assetData.map(item => {return {id: item.buildingId, name:item.buildingName};}), 'id');
        }
      }), 'clientsSub');
  }

  loadClients(): void {
    this.loadingSubject.next(true);
    const url: string = 'firmware-deployment/get-clients';
    this.addSubscription(this.api.get(url, true)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.assets.clients = res?.items || [];
        }
      }), 'clientsSub');
  }


  getFirmwares(clientId, deviceType): void {
    this.loadingSubject.next(true);
    const url: string = 'firmware-deployment/get-firmwares?clientId='+clientId+'&deviceType='+deviceType;
    this.addSubscription(this.api.get(url, true)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.assets.firmwares = res?.items || [];
        }
      }), 'getFirmwaresSub');
  }

  getGatewaysOfClient(clientId, floorIds): Promise<any[]> {

    return new Promise((resolve, reject) => {
        this.loadingSubject.next(true);
        const url: string = 'firmware-deployment/get-gateways?clientId='+clientId+'&floorIds='+floorIds;
        this.addSubscription(this.api.get(url, true)
          .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
          .subscribe({
            next: (res: any) => {
              if (this.isDestroyed) {
                return;
              }
              resolve(res?.items || []);
            }
          }), 'getGatewaysOfClientSub');
    });  
  }

  updateGatewaysOfClient(clientId, floorIds, firmwareUrl): void {
    this.loadingSubject.next(true);
    const url: string = 'firmware-deployment/update-gateways?clientId='+clientId+'&floorIds='+floorIds+'&firmwareUrl='+firmwareUrl;
    this.addSubscription(this.api.get(url, true)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
        }
      }), 'updateGatewaysOfClientSub');
  }

}
