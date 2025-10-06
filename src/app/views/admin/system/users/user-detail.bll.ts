import { Injectable, Injector } from '@angular/core';
import { finalize, Subject, take } from 'rxjs';
import { environment as env } from '../../../../../environments/environment';
import { BaseBll } from '../../../../commons/base.bll';
import { UserDetail, UserDetailVM } from './users.model';

@Injectable()
export class UserDetailBll extends BaseBll {

  user: UserDetailVM;

  readonly apiBase: string;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private userSubject = new Subject<boolean>();
  public user$ = this.userSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.apiBase = env.apiURL.replace('organization', this.organization);
  }

  loadUserDetail(id: string): void {
    this.loadingSubject.next(true);
    const url: string = `user?UserId=${id}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items = (res?.items || []).map((x: UserDetail) => {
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
                optIn: x.optIn,
                picture: x.picture,
                badgeNumber: x.badge_number,
                favorites: x.favorites,
                lastLogin: x.last_login,
                company: x.company,
                accessToken: x.access_token,
                unitOfTempInF: x.unitOfTempInF,
                emergencyPersonnel: x.emergencyPersonnel,
                utype: (x as any).utype
              };
            });
            this.user = items[0];
            this.userSubject.next(true);
          },
          error: this.errorFn
        }), 'userDetailSub');
  }

  setUserAccessToken(id: string): void {
    this.loadingSubject.next(true);
    const url: string = 'user/set-access-token';
    const formData = new FormData();
    formData.append('UserId', id);
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            this.user.accessToken = res.access_token;
            this.userSubject.next(true);
          },
          error: this.errorFn
        }), 'accessTokenSub');
  }

  resetPassword(email: string): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('email', email);
    const url: string = 'user/request-password-reset';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            if (res.statusCode == 200) {
              this.showMessage(res.message);
            }
          },
          error: this.errorFn
        }), 'passwordResetSub');
  }

}
