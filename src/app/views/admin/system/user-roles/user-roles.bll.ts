import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { UserRole, UserRoleVM } from './user-roles.model';

@Injectable()
export class UserRolesBll extends BaseBll {

  roles: UserRoleVM[]; // all data

  locations: any[];

  readonly hierarchyOptions: any[] = [
    { label: '1', value: 1 },
    { label: '2', value: 2 },
    { label: '3', value: 3 },
    { label: '4', value: 4 }
  ];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private rolesSubject = new Subject<boolean>();
  public roles$ = this.rolesSubject.asObservable();

  userRoleName: string = '';

  constructor(injector: Injector) {
    super(injector);
  }

  loadUserRoles(): void {
    this.loadingSubject.next(true);
    const url: string = 'user-role';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.roles = data.map((x: UserRole) => {
            return {
              id: x.UserTypeId,
              name: x.userRole,
              description: x.description,
              locations: x.LocationId,
              hierarchy: x.hierarchy || 0
            };
          });
          if (this.userRoleName != 'AVUITY_ADMIN') {
            this.roles = this.roles.filter(item => item.name != 'AVUITY_ADMIN');
          }
          this.rolesSubject.next(true);
        },
        error: this.errorFn
      }), 'userRolesSub');
  }

  loadLocations(): void {
    this.loadingSubject.next(true);
    const url: string = 'location';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.locations = (res?.items || []).sort((a: any, b: any) => {
            const x: string = a.locationName || '';
            const y: string = b.locationName || '';
            return x.localeCompare(y);
          });
        },
        error: this.errorFn
      }), 'locationsSub');
  }

  deleteUserRole(role: UserRoleVM, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'user-role/delete';
    const formData = new FormData();
    formData.append('UserTypeId', role.id);
    this.addSubscription(this.api.post(url, formData)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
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
      }), 'roleDeleteSub');
  }

}
