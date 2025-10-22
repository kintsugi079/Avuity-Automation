import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';

export interface Token {
  AccessTokenId: string;
  UserId: string;
  userName: string;
  email: string;
  accessToken: string;
  expiration: string;
}

@Injectable()
export class AccessTokenBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private tokenCreationSubject = new Subject<boolean>();
  isTokenCreating$ = this.tokenCreationSubject.asObservable();

  private tokensSubject = new Subject<Token[]>();
  tokens$ = this.tokensSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadTokens(userId: string): void {
    this.loadingSubject.next(true);
    const url: string = `access-token?UserId=${userId}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe((res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.tokensSubject.next(res.items);
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }), 'tokensSub');
  }

  createToken(month: string, userId: string, onComplete?: () => void) {
    this.tokenCreationSubject.next(true);
    const formData = new FormData();
    formData.append('UserId', userId);
    formData.append('expiration', month);
    const url: string = 'access-token/create';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1), finalize(() => this.tokenCreationSubject.next(false)))
        .subscribe(() => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.presentToast('Token created successfully', 2000, 'success');
          if (onComplete) {
            onComplete();
          }
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }));
  }

  deleteToken(tokenId: string, userId: string): void {
    const formData = new FormData();
    formData.append('AccessTokenId', tokenId);
    const url: string = 'access-token/delete';
    this.addSubscription(
      this.api.post(url, formData)
        .pipe(take(1))
        .subscribe(() => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.presentToast('Token deleted successfully', 2000, 'success');
          this.loadTokens(userId);
        }, (error) => {
          switch (error.error?.statusCode) {
            case HttpStatusCode.BadRequest:
              this.toast.presentToast(error.error?.message);
              break;
            default:
              this.toast.presentToast('Errors.issue-connecting-to-server');
              break;
          }
        }));
  }

}
