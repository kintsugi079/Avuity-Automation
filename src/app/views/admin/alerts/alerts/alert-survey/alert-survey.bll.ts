import { HttpStatusCode } from '@angular/common/http';
import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { State, Step } from './alert-survey.model';

@Injectable()
export class AlertSurveryBll extends BaseBll {

    steps: Step[];

    private loadingSubject = new Subject<boolean>();
    public isLoading$ = this.loadingSubject.asObservable();

    private busySubject = new Subject<boolean>();
    public busy$ = this.busySubject.asObservable();

    private stateSubject = new Subject<State>();
    public state$ = this.stateSubject.asObservable();

    constructor(injector: Injector) {
        super(injector);
    }

    loadQuestions(instanceId: string, areaId: string): void {
        this.loadingSubject.next(true);
        const url: string = `alert/get-survey-questions?instanceId=${instanceId}&areaId=${areaId}`;
        this.addSubscription(this.api
            .get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    if (res.statusCode != 200) {
                        // Unknown state
                        return;
                    }
                    if (res.statusCode == 200 && !res?.questions) {
                        this.stateSubject.next({ isAlreadyDone: true, message: res.message });
                        return;
                    }
                    const obj: { [key: string]: string } = res?.questions || {};
                    const steps = Object.entries(obj).map(x => new Step(x[0], x[1]));
                    const firstStep = new Step('cleanliness', 'Please rate the cleanliness of the area before servicing');
                    steps.unshift(firstStep);
                    this.steps = steps;
                    this.stateSubject.next({ isNewSurvey: true });
                },
                error: (error: any) => {
                    const code = error.status;
                    switch (code) {
                        case HttpStatusCode.BadRequest:
                        case HttpStatusCode.NotFound:
                            this.stateSubject.next({ isError: true, message: error.error?.message });
                            break;
                        default:
                            this.stateSubject.next({ isError: true, message: 'Connectivity issue' });
                            break;
                    }
                }
            }), 'questionsSub');
    }

    submit(data: FormData, onSuccess: () => void): void {
        this.busySubject.next(true);
        const url: string = 'alert/save-survey';
        this.api.post(url, data)
            .pipe(take(1), finalize(() => this.busySubject.next(false)))
            .subscribe({
                next: () => {
                    if (onSuccess) {
                        onSuccess();
                    }
                },
                error: this.errorFn
            });
    }

}
