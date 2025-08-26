import { Injectable, Injector } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { CreateEditNetworkComponent } from './create-edit-network/create-edit-network.component';
import { Network, NetworksResponse, QueryParams } from './network.model';

@Injectable()
export class NetworkBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();

  public isLoading$ = this.loadingSubject.asObservable();

  private networks = new Subject<NetworksResponse>();

  public networks$ = this.networks.asObservable();

  public assetData: any[] = [];

  public networkTypes: any[] = [];

  constructor(injector: Injector) {
    super(injector);
  }

  loadNetworks(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('network?', params);

    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
      }))
      .subscribe({
        next: (response: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.networks.next({ response: response.items, totalCount: response.totalCount });
        },
        error: this.errorFn
      }), 'networksSub');
  }

  loadNetwork(NetworkId: string): any {
    return new Promise(async (resolve, reject) => {
      const url = 'network?NetworkId=' + NetworkId;
      this.addSubscription(this.api
        .get(url)
        .pipe(take(1))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            resolve(res);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                reject(error)
                break;
            }
          }
        }));
    });

  }

  loadNetworkTypes(): void {
    this.loadingSubject.next(true);
    const url = 'network/network-type';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
      }))
      .subscribe({
        next: (response: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.networkTypes = response.items;
          this.networkTypes = this.networkTypes.sort((a, b) => a.networkTypeName.localeCompare(b.networkTypeName));
        },
        error: this.errorFn
      }), 'networkTypes');
  }


  createUpdateNetwork(data: Network, dialogRef: MatDialogRef<CreateEditNetworkComponent>): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('BuildingId', data.BuildingId ? data.BuildingId.toString() : '');
    formData.append('FloorId', data.FloorId ? data.FloorId.toString() : '');
    formData.append('NetworkTypeId', data.NetworkTypeId ? data.NetworkTypeId.toString() : '');
    formData.append('otherFloors', data.otherFloors ? data.otherFloors.toString() : '');
    formData.append('networkName', data.networkName.toString());
    let url: string;
    if (data.NetworkId == '') {
      formData.append('NetworkId', '');
      url = `network/create`
    } else {
      formData.append('NetworkId', data.NetworkId);
      url = `network/update`
    }
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (data.NetworkId == '') {
            this.toast.presentToast('Network Created Successfully', 2000, 'success');
          } else {
            this.toast.presentToast('Network Updated Successfully', 2000, 'success');
          }
          dialogRef.close(true);
        },
        error: (error: any) => {
          dialogRef.close(true);
          switch (error.error?.statusCode) {
            case 400:
              //this.errorMessage = error.error?.message;
              //this.toast.presentToast( this.errorMessage , 4000);
              break;
            default:
              this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
              break;
          }
        }
      }), 'dataSub');
  }


  deleteNetwork(network: Network, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'network/delete';
    const formData = new FormData();
    formData.append('NetworkId', network.NetworkId);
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
      }), 'networkDeleteSub');
  }


  unMapNetwork(network: Network, callback: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'network/delete';
    const formData = new FormData();
    formData.append('NetworkId', network.NetworkId);
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
      }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          if (callback) {
            callback();
          }
        },
        error: this.errorFn
      }), 'networkUnmapSub');
  }

  monitorUnmonitorNetwork(network: Network, monitor: boolean = false, callback: () => void): void {
    this.loadingSubject.next(true);
    let url: string = 'network/activate-sensors?NetworkId=' + network.NetworkId;
    if (monitor == false) {
      url = 'network/deactivate-sensors?NetworkId=' + network.NetworkId;
    }
    const formData = new FormData();
    formData.append('NetworkId', network.NetworkId);
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
      }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.loadingSubject.next(false);
          if (callback) {
            callback();
          }
        },
        error: this.errorFn
      }), 'networkUnmapSub');
  }

  async getSensorAssets() {
    return new Promise(async (resolve, reject) => {
      let url: string = `assets/get-assets-with-sensors`;
      this.addSubscription(this.api
        .get(url)
        .pipe(take(1))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }

            this.assetData = res.data;
            resolve(true);
          },
          error: (error) => {
            switch (error.error?.statusCode) {
              case 400:
                this.toast.presentToast(error.error?.message, 2000);
                reject(error)
                break;
              default:
                this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
                reject(error)
                break;
            }
          }
        }));
    })
  }


  deleteGateway(gateway: any, onDelete: () => void): void {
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
      }), 'getwayseleteSub');
  }

  deleteSensor(sensor: any, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'sensor/delete';
    const formData = new FormData();
    formData.append('SensorId', sensor.SensorId);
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
      }), 'sensorDeleteSub');
  }


  signalLevelImage(level: number): string | undefined {
    if (level <= 100 && level > 75) {
      return 'signal_full.png';
    } else if (level <= 75 && level > 50) {
      return 'signal_3.png';
    } else if (level <= 50 && level > 25) {
      return 'signal_2.png';
    } else if (level <= 25 && level > 0) {
      return 'signal_1.png';
    } else if (level == 0) {
      return 'signal_none.png';
    }
    return undefined;
  }

  batteryLevelImage(level: number): string | undefined {
    if (level <= 100 && level > 80) {
      return 'battery_full.png';
    } else if (level <= 80 && level > 60) {
      return 'battery_4.png';
    } else if (level <= 60 && level > 40) {
      return 'battery_3.png';
    } else if (level <= 40 && level > 20) {
      return 'battery_2.png';
    } else if (level <= 20 && level > 0) {
      return 'battery_1.png';
    } else if (level == 0) {
      return 'battery_0.png';
    }
    return undefined;
  }

}
