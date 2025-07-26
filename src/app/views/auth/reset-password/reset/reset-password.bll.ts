import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { catchError, finalize, Subject, take, throwError } from 'rxjs';
import { BaseService } from '../../../../commons/base.service';
import { focusElement } from '../../../../utils/utils';

@Injectable()
export class ResetPasswordBll extends BaseService {

    private user: any;

    private token: string;

    get username(): string {
        return this.user?.username || '';
    }

    private loadingSubject = new Subject<boolean>();
    public isLoading$ = this.loadingSubject.asObservable();

    private busySubject = new Subject<boolean>();
    public busy$ = this.busySubject.asObservable();

    constructor(protected injector: Injector) {
        super(injector);
    }

    validateToken(token: string, onError?: () => void): void {
        delete this.user;
        this.token = token;
        this.busySubject.next(true);
        const url: string = `user/reset-pass-user-info?token=${this.token}`;
        this.addSubscription(
            this.api
                .get(url)
                .pipe(
                    take(1),
                    finalize(() => this.busySubject.next(false)),
                    catchError((error: any) => {
                        const code = error.status;
                        if (code == HttpStatusCode.Unauthorized) {
                            if (onError) {
                                onError();
                            }
                            error['ignore'] = true;
                            this.showMessage('Password reset token is expired or invalid. Please retry.', 'warn');
                        }
                        return throwError(() => error);
                    }))
                .subscribe({
                    next: (res) => {
                        if (res.statusCode == HttpStatusCode.Ok) {
                            this.user = res.item;
                            focusElement('password');
                        }
                    },
                    error: this.errorFn
                })
            , 'validateTokenSub');
    }

    resetPassword(data: any, onSuccess?: () => void): void {
        if (!this.token) {
            this.showMessage('Password reset token not found', 'error');
            return;
        }
        this.loadingSubject.next(true);
        const url: string = `user/reset-password?token=${this.token}`;
        const formData = new FormData();
        formData.append('password', data.password);
        formData.append('confirmPassword', data.confirmPassword);
        this.addSubscription(
            this.api
                .post(url, formData)
                .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
                .subscribe({
                    next: (res) => {
                        if (res.statusCode == HttpStatusCode.Ok) {
                            this.showMessage('Password updated successfully');
                            if (onSuccess) {
                                onSuccess();
                            }
                        }
                    },
                    error: this.errorFn
                })
            , 'resetPasswordSub');
    }

}
