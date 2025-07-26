import { Injectable, Injector } from '@angular/core';
import { NavController } from '@ionic/angular';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';

@Injectable()
export class RegisterBll extends BaseBll {

    private loadingSubject = new Subject<boolean>();
    isLoading$ = this.loadingSubject.asObservable();

    constructor(
        injector: Injector,
        private nav: NavController
    ) {
        super(injector);
    }

    registerUser(data: any): void {
        this.loadingSubject.next(true);
        const formData = new FormData();
        formData.append('username', data.username);
        formData.append('firstName', data.firstName);
        formData.append('lastName', data.lastName);
        formData.append('email', data.email);
        formData.append('password', data.password);

        const url: string = 'user/register';
        this.addSubscription(this.api.post(url, formData)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (res) => {
                    if (res.statusCode == 200) {
                        this.showMessage('Auth.messages.register-success');
                        this.nav.navigateBack('login');
                    }
                }, error: this.errorFn
            }));
    }

}
