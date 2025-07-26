import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { UserRole, UserRoleVM } from './user-roles.model';

@Injectable()
export class UserRoleDetailBll extends BaseBll {

  role: UserRoleVM;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private roleSubject = new Subject<boolean>();
  public role$ = this.roleSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadRoleDetail(id: string): void {
    this.loadingSubject.next(true);
    this.addSubscription(
      this.api.get(`user-role?UserTypeId=${id}`)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items = (res?.items || []).map((x: UserRole) => {
              return {
                id: x.UserTypeId,
                name: x.userRole,
                description: x.description,
                locations: x.LocationId,
                hierarchy: x.hierarchy,
                accessList: x.accessList
              };
            });
            this.role = items[0];
            this.roleSubject.next(true);
          },
          error: this.errorFn
        }), 'roleDetailSub');
  }

}
