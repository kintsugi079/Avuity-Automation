import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BehaviorSubject, finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { boolToNumberStr, isUndefined } from '../../utils/utils';
import { FloorDetails, User } from './profile.model';

@Injectable()
export class ProfileBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private userSubject = new BehaviorSubject<User>(null);
  user$ = this.userSubject.asObservable();

  private floorDetailsSubject = new Subject<FloorDetails>();
  floorDetails$ = this.floorDetailsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  getUserProfile(): void {
    this.loadingSubject.next(true);
    const url: string = 'user/refresh';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe(async (res: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (res.statusCode == HttpStatusCode.Ok) {
          res.user.role = res.roleName;
          res.user.bookingRestrictionName = res.bookingRestrictionName;
          await this.storage.setUser(res.user);
        }
        this.storage.getUser().then((res: any) => {
          if (res) {
            this.userSubject.next(res)
          }
        });
        this.storage.getBuildingFloor().then((data: any) => {
          if (data) {
            this.floorDetailsSubject.next(data)
          }
        });
      }, (error) => {
        switch (error.error?.statusCode) {
          case HttpStatusCode.BadRequest:
            this.toast.presentToast(error.error?.message, 2000);
            break;
          default:
            this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
            break;
        }
      }), 'loadProfileSub');
  }

  updateUserProfile(group: FormGroup, autoAccept: boolean, image: Blob | string, useCustomDashboard: boolean | null, onComplete: () => void) {
    this.loadingSubject.next(true);
    const formData = new FormData();
    const username = group.get('userName');
    if (username?.value) {
      formData.append('userName', username.value);
    }
    formData.append('firstName', group.get('firstName').value);
    formData.append('lastName', group.get('lastName').value);
    formData.append('email', group.get('email').value);
    formData.append('unitOfTempInF', group.get('unitOfTempInF').value);
    if (image !== undefined) {
      formData.append('profileImg', image || '');
    }
    if (!isUndefined(autoAccept)) {
      formData.append('optIn', boolToNumberStr(autoAccept))
    }
    if (!isUndefined(useCustomDashboard)) {
      formData.append('useCustomDash', boolToNumberStr(useCustomDashboard));
    }

    const url: string = 'user/update';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe((res: any) => {
        if (this.isDestroyed) {
          return;
        }
        if (res.statusCode == HttpStatusCode.Ok) {
          this.toast.presentToast('Profile.messages.profile-updated', 2000, 'success');
          const user = res?.user;
          if (!user) {
            return;
          }
          if (user?.picture) {
            user.picture = `${user.picture}&ts=${Date.now()}`;
          }
          this.storage.setUser(user).then(() => {
            this.storage.emitUser(user);
          });
          if (group.dirty) {
            group.markAsPristine();
          }
          if (onComplete) {
            onComplete();
          }
        }
      }, (error) => {
        switch (error.error?.statusCode) {
          case HttpStatusCode.BadRequest:
            this.toast.presentToast(error.error?.message, 2000);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            break;
        }
      }), 'userUpdateSub');
  }

  resetPassword(email: string): void {
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('email', email);
    const url: string = 'user/request-password-reset';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            this.toast.presentToast(res.message, 2000, 'success');
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'resetPassSub');
  }

  resetAccessToken(): void {
    this.loadingSubject.next(true);
    const url: string = 'user/reset-access-token';
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == HttpStatusCode.Ok) {
            const user = this.userSubject.value;
            user.access_token = res.access_token;
            this.userSubject.next(user);
            this.toast.presentToast(res.message, 2000, 'success');
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'resetAccessTokenSub');
  }

}
