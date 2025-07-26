import { Injectable } from '@angular/core';
import { finalize, Subject, take } from 'rxjs';
import { ApiService } from '../../../services/api/api.service';
import { ToastService } from '../../../services/toast/toast.service';

export interface Token {
  AccessTokenId: string;
  UserId: string;
  userName: string;
  email: string;
  accessToken: string;
  expiration: string;
}

@Injectable()
export class AccessTokenBll {

  private loadingSubject = new Subject<boolean>();
  isLoading$ = this.loadingSubject.asObservable();

  private isCreateTokenLoading = new Subject<boolean>();
  isCreateTokenLoading$ = this.isCreateTokenLoading.asObservable();

  private tokensSubject = new Subject<Token[]>();
  tokens$ = this.tokensSubject.asObservable();

  constructor(
    private api: ApiService,
    public toast: ToastService
  ) {
    // noop
  }

  getTokens(userId: string): void {
    this.loadingSubject.next(true);
    const url = `access-token?UserId=${userId}`;
    this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe((res) => {
        this.tokensSubject.next(res.items);
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            break;
        }
      });
  }

  createToken(month: string, userId: string, onComplete?: () => void) {
    this.isCreateTokenLoading.next(true);
    const formData = new FormData();
    formData.append('UserId', userId);
    formData.append('expiration', month);
    const url: string = 'access-token/create';
    this.api.post(url, formData)
      .pipe(take(1), finalize(() => this.isCreateTokenLoading.next(false)))
      .subscribe(() => {
        if (onComplete) {
          onComplete();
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
      });
  }

  deleteToken(tokenId: string, userId: string): void {
    const formData = new FormData();
    formData.append('AccessTokenId', tokenId);
    const url: string = 'access-token/delete';
    this.api.post(url, formData)
      .pipe(take(1))
      .subscribe(() => {
        this.toast.presentToast('Token successfully removed', 2000, 'success');
        this.getTokens(userId);
      }, (error) => {
        switch (error.error?.statusCode) {
          case 400:
            this.toast.presentToast(error.error?.message, 2000);
            break;
          default:
            this.toast.presentToast('Errors.issue-connecting-to-server', 4000);
            break;
        }
      });
  }

}
