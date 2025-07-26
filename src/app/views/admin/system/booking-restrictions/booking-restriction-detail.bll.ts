import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { toBoolean } from '../../../../utils/utils';
import { Option } from '../../../../views/shared/models/options';
import {
  AreaGroupInner as AreaGroup,
  BookingRestrictionDetail,
  BookingRestrictionDetailVM,
  User
} from './booking-restrictions.model';

@Injectable()
export class BookingRestrictionDetailBll extends BaseBll {

  bookingRestriction: BookingRestrictionDetailVM;

  filter: string;

  users: User[]; // current users

  searchedUsers: User[];

  areaGroups: Option[]; // Area Group Options

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private searchingSubject = new Subject<boolean>();
  public isSearching$ = this.searchingSubject.asObservable();

  private bookingRestrictionSubject = new Subject<boolean>();
  public bookingRestriction$ = this.bookingRestrictionSubject.asObservable();

  private searchedUsersSubject = new Subject<User[]>();
  public searchedUsers$ = this.searchedUsersSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadBookingRestrictionDetail(id: string, onComplete?: () => void): void {
    this.loadingSubject.next(true);
    this.addSubscription(
      this.api.get(`booking-restriction?UserGroupId=${id}`)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items = (res?.items || []).map((x: BookingRestrictionDetail) => {
              return {
                id: x.UserGroupId,
                name: x.userGroupName,
                floors: x.floors,
                weeklyLimit: x.weekly_limit,
                areaGroups: x.areaGroups,
                weekdays: x.weekDayNo,
                weekdayNames: x.weekDays,
                allowOtherSite: toBoolean(x.allowOtherSite),
                users: x.users
              };
            });
            this.bookingRestriction = items[0];
            const obj = this.bookingRestriction.users || {};
            this.users = Object.entries(obj)
              .map(x => {
                return { UserId: x[0], email: x[1] };
              })
              .sort((a, b) => a.email.localeCompare(b.email));
            this.bookingRestrictionSubject.next(true);
            if (onComplete) {
              onComplete();
            }
          },
          error: this.errorFn
        }), 'bookingRestrictionDetailSub');
  }

  loadAreaGroups(floors: string[], callback: () => void): void {
    if (!floors?.length) {
      this.areaGroups = [];
      if (callback) {
        callback();
      }
      return;
    }
    this.loadingSubject.next(true);
    const url: string = `booking-restriction/get-area-groups?floors=${floors}`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: AreaGroup[] = res?.items || [];
          this.areaGroups = items.map(x => {
            return { name: x.groupName, value: x.AreaGroupId };
          });
          if (callback) {
            callback();
          }
        },
        error: this.errorFn
      }), 'areaGroupsByFloorsSub');
  }

  searchUsers(txt: any, columnName:string = 'user'): void {
    if (!txt) {
      return;
    }
    this.filter = txt;
    this.searchingSubject.next(true);
    const url = `user/booking-restriction-search?search=${txt}&includeSelf=1&columnName=${columnName}`;
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.searchingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items = (res?.items || []) as any[];
          this.searchedUsers = items;
          this.updateSearchedUsers();
        },
        error: this.errorFn
      }), 'searchUsersSub');
  }

  private updateSearchedUsers(): void {
    if (!this.searchedUsers?.length) {
      return;
    }
    const ids = (this.users || []).map(x => x.UserId);
    const users: User[] = this.searchedUsers.filter(x => !ids.includes(x.UserId));
    this.searchedUsersSubject.next(users);
  }

  addUsers(users: string[], onComplete?: () => void): void {
    if (!users?.length) {
      return;
    }
    this.loadingSubject.next(true);
    const url: string = 'booking-restriction/update-user';
    const formData = new FormData();
    formData.append('group', this.bookingRestriction.id);
    formData.append('users', users.join());
    this.addSubscription(this.api
      .post(url, formData)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({
            message: 'Users added successfully',
            panelClass: 'success'
          });
          this.loadBookingRestrictionDetail(this.bookingRestriction.id, () => {
            this.updateSearchedUsers();
          });
          if (onComplete) {
            onComplete();
          }
        },
        error: this.errorFn
      }), 'addUsersSub');
  }

  removeUsers(users: string[], onComplete?: () => void): void {
    if (!users?.length) {
      return;
    }
    this.loadingSubject.next(true);
    const url: string = 'booking-restriction/remove-users';
    const formData = new FormData();
    formData.append('users', users.join());
    this.addSubscription(this.api
      .post(url, formData)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({
            message: 'Users removed successfully',
            panelClass: 'success'
          });
          this.loadBookingRestrictionDetail(this.bookingRestriction.id, () => {
            this.updateSearchedUsers();
          });
          if (onComplete) {
            onComplete();
          }
        },
        error: this.errorFn
      }), 'removeUsersSub');
  }

}
