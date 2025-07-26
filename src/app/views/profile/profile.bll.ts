import { Injectable, Injector } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { BehaviorSubject, finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { boolToNumberStr, isUndefined } from '../../utils/utils';
import { LocationDetails, User } from './profile.model';

@Injectable()
export class ProfileBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private userSubject = new BehaviorSubject<User>(null);
  user$ = this.userSubject.asObservable();

  private locationDetails = new Subject<LocationDetails>();
  locationDetails$ = this.locationDetails.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  getUserProfile(): void {
    this.loadingSubject.next(true);
    const url: string = 'user/refresh';
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe(async (res: any) => {
        if (res.statusCode == 200) {
          res.user.role = res.roleName;
          res.user.bookingRestrictionName = res.bookingRestrictionName;
          await this.storage.setUser(res.user);
        }
        this.storage.getUser().then((res) => {
          if (res) {
            this.userSubject.next(res)
          }
        });
        this.storage.getBuildingFloor().then((data) => {
          if (data) {
            this.locationDetails.next(data)
          }
        });
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            break;
          default:
            this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
            break;
        }
      }), 'loadProfileSub');
  }

  public async updateUserProfile(group: FormGroup, autoAccept: boolean, imgPath: string, useCustomDashboard: boolean | null) {
    this.loadingSubject.next(true);
    const formData = new FormData();
    if (group.get('userName').value) {
      formData.append('userName', group.get('userName').value);
    }
    formData.append('firstName', group.get('firstName').value);
    formData.append('lastName', group.get('lastName').value);
    formData.append('email', group.get('email').value);
    formData.append('unitOfTempInF', group.get('unitOfTempInF').value);
    if (autoAccept == false) {
      formData.append('optIn', '0')
    }
    if (autoAccept == true) {
      formData.append('optIn', '1')
    }
    formData.append('defaultBuilding', '58');
    formData.append('defaultFloor', '74');
    if (imgPath) {
      formData.append('profileImg', imgPath);
    }

    if (!isUndefined(useCustomDashboard)) {
      formData.append('useCustomDash', boolToNumberStr(useCustomDashboard));
    }

    const url: string = 'user/update';
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe((res: any) => {
        if (res.statusCode == 200) {
          this.storage.setUser(res.user);
          window.location.reload();
          this.toast.presentToast('Profile.messages.profile-updated', 2000, 'success')
        }
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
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
          if (res.statusCode == 200) {
            this.toast.presentToast(res.message, 2000, 'success');
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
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
          if (res.statusCode == 200) {
            const user = this.userSubject.value;
            user.access_token = res.access_token;
            this.userSubject.next(user);
            this.toast.presentToast(res.message, 2000, 'success');
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case 400:
              this.toast.presentToast(error.error?.message, 2000);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
              break;
          }
        }), 'resetAccessTokenSub');
  }

}
