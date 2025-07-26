import { Injectable, Injector } from '@angular/core';
import { Subject } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { Params } from './down-sensors.model';

@Injectable()
export class DownSensorBll extends BaseBll {

  public areasSubject = new Subject<boolean>();
  public areas$ = this.areasSubject.asObservable();

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  init(params: Params): void {
  }
}
