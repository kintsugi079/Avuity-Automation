import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { toBoolean } from '../../../../../utils/utils';
import { SystemParam, SystemParamVM } from '../system-params.model';

@Injectable()
export class SystemParamDetailBll extends BaseBll {

  param: SystemParamVM;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private paramSubject = new Subject<boolean>();
  public param$ = this.paramSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadParamDetail(id: string): void {
    this.loadingSubject.next(true);
    const url: string = `get-system-parameter?SystemParameterId=${id}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items = (res?.items || []).map((x: SystemParam) => {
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
            this.param = items[0];
            this.paramSubject.next(true);
          },
          error: this.errorFn
        }), 'paramDetailSub');
  }

}
