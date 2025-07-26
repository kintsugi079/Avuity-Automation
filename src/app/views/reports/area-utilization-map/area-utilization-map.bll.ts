import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, Observable, take } from 'rxjs';
import { BaseReportBll } from '../base.report.bll';
import { PageEvent } from '@angular/material/paginator';

@Injectable()
export class AreaUtilizationMapBll extends BaseReportBll {



  private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
  private isResponseLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);


  constructor(injector: Injector) {
    super(injector);
  }


  async getAllMapData(floorId) {
    return new Promise((resolve, reject) => {
      this.api
            .get('way-finder/map-data?floorId='+floorId)
            .subscribe({
              next: (response: any) => {
                //response.layers = response.layers.filter(layer => layer.layerType !== 'circle');
                response.layers = response.layers.filter(layer => layer.layerType !== 'marker');
                resolve(response);
              },
              error: (error) => {
                switch (error.error?.statusCode) {
                  case 400:
                    reject(error);
                  default:
                    reject(error);
                }
              }
            });
    });
  };

  //#region Observable Getters
  public get isLoading$(): Observable<boolean> {
    return this.isLoading.asObservable();
  }

  public get isResponseLoading$(): Observable<boolean> {
    return this.isResponseLoading.asObservable();
  }

  //#endregion Observable Getters
}
