import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { take } from 'rxjs';
import { BaseService } from '../../../../commons/base.service';

@Injectable()
export class PasswordResetBll extends BaseService {

    constructor(protected injector: Injector) {
        super(injector);
    }

    requestPasswordReset(email: string): void {
        const url: string = 'user/request-password-reset';
        const formData = new FormData();
        formData.append('email', email);
        this.addSubscription(
            this.api
                .post(url, formData)
                .pipe(take(1))
                .subscribe({
                    next: (res) => {
                        if (res.statusCode == HttpStatusCode.Ok) {
                            this.toast.presentToast(res.message, 2000, 'success');
                        }
                    },
                    error: this.errorFn
                })
            , 'passwordResetSub');
    }

}
