import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { toBoolean } from '../../../../utils/utils';
import { SystemParam, SystemParamGroup, SystemParamVM } from './system-params.model';

@Injectable()
export class SystemParamsBll extends BaseBll {

  params: SystemParamVM[]; // all data

  paramGroups: SystemParamGroup[];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private groupsSubject = new Subject<boolean>();
  public groups$ = this.groupsSubject.asObservable();

  private paramsSubject = new Subject<boolean>();
  public params$ = this.paramsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadSystemParams(): void {
    this.loadingSubject.next(true);
    const url: string = 'system-parameter';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.params = data.map((x: SystemParam) => {
            return {
              id: x.SystemParameterId,
              name: x.parameterName,
              value: x.parameterValue,
              description: x.parameterDesc,
              group: x.parameterGroupName,
              groupId: x.SystemParameterGroupId,
              isUserEditable: toBoolean(x.isUserEditable)
            };
          });
          this.paramsSubject.next(true);
        },
        error: this.errorFn
      }), 'loadSystemParamsSub');
  }

  loadParamGroups(): void {
    this.groupsSubject.next(true);
    const url: string = 'system-parameter/system-parameter-group';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.groupsSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.paramGroups = res?.items || [];
        },
        error: this.errorFn
      }), 'paramGroupsSub');
  }

}
