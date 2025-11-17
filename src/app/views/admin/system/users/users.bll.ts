import { Injectable, Injector } from '@angular/core';
import { catchError, finalize, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { SystemService } from '../../../../services/system/system.service';
import {
  BookingRestriction,
  EmergencyPersonnel,
  emergencyPersonnels,
  QueryParams,
  User,
  UserRole,
  UserVM
} from './users.model';

@Injectable()
export class UsersBll extends BaseBll {

  private userHierarchy: any;

  private userRoleName: string;

  userRoles: UserRole[] = [{ userRole: 'All', UserTypeId: '' }];

  filtertedUserRoles: UserRole[];

  bookingRestrictions: BookingRestriction[];

  readonly statusOptions: any[] = [
    { label: 'All', value: '' },
    { label: 'Active', value: '10' },
    { label: 'Inactive', value: '20' }
  ];

  readonly statusOptions2: any[] = [
    { label: 'Active', value: '10' },
    { label: 'Inactive', value: '20' }
  ];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private usersSubject = new Subject<any>();
  public users$ = this.usersSubject.asObservable();

  public loadUsersSubject = new Subject<boolean>();
  public loadUsers$ = this.loadUsersSubject.asObservable();

  get showEmergencyPersonnel(): boolean {
    return this.system?.isEmergencyPersonnel;
  }

  get emergencyPersonnels(): EmergencyPersonnel[] {
    return emergencyPersonnels;
  }

  constructor(injector: Injector, public system: SystemService) {
    super(injector);
    this.getUserHierarchy();
    this.getUserRole();
  }

  private async getUserHierarchy(): Promise<void> {
    this.userHierarchy = await this.storage.getUserHierarchy();
  }

  private async getUserRole(): Promise<void> {
    await this.storage.getUser().then((res) => {
      if (res) {
        this.userRoleName = res.role;
      }
    });
  }

  loadUsers(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('user?', params);
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          const users = data.map((x: User) => {
            return {
              id: x.UserId,
              username: x.username,
              firstName: x.firstName,
              lastName: x.lastName,
              email: x.email,
              typeId: x.UserTypeId,
              role: x.userRole,
              status: x.status,
              groupId: x.UserGroupId,
              groupName: x.userGroupName,
              lastLogin: x.last_login,
              emergencyPersonnel: x.emergencyPersonnel
            };
          });
          this.usersSubject.next({ data: users, totalCount: res?.totalCount });
        },
        error: this.errorFn
      }), 'usersSub');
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
          const userRoles: UserRole[] = res?.items || [];
          this.userRoles.push(...userRoles);
          this.filtertedUserRoles = userRoles.filter(x => x.hierarchy <= this.userHierarchy);
          if (this.userRoleName != 'AVUITY_ADMIN') {
            this.filtertedUserRoles = this.filtertedUserRoles.filter(item => item.userRole != 'AVUITY_ADMIN');
          }
        },
        error: this.errorFn
      }), 'userRolesSub');
  }

  loadBookingRestrictions(): void {
    this.loadingSubject.next(true);
    const url: string = 'booking-restriction';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.bookingRestrictions = res?.items || [];
        },
        error: this.errorFn
      }), 'bookingRestrictionsSub');
  }

  deleteUser(user: UserVM, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'user/delete';
    const formData = new FormData();
    formData.append('UserId', user.id);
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
      }), 'userDeleteSub');
  }

}
