import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';

export class BusinessDivision {
    BusinessDivisionId: string;
    divisionName: string;
}

@Injectable()
export class BusinessDivisionsBll extends BaseBll {

    private loadingSubject = new Subject<boolean>();
    public isLoading$ = this.loadingSubject.asObservable();

    private table: { [key: string]: BusinessDivision[] } = {};

    get dataSource(): BusinessDivision[] {
        return this.table.dataSource;
    }

    constructor(injector: Injector) {
        super(injector);
    }

    loadBusinessDivisions(): void {
        this.loadingSubject.next(true);
        const url: string = 'business-division';
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    this.table.dataSource = res?.items || [];
                },
                error: (error: any) => {
                    switch (error.error?.statusCode) {
                        case 400:
                            this.toast.presentToast(error.error?.message, 2000);
                            break;
                        default:
                            this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
                            break;
                    }
                }
            }), 'divisionsSub');
    }


    createEditItem(item: BusinessDivision): void {
        this.loadingSubject.next(true);
        const formData = new FormData();
        if (item.BusinessDivisionId) {
            formData.append('BusinessDivisionId', `${item.BusinessDivisionId}`);
        }
        formData.append('divisionName', item.divisionName);

        const url: string = `business-division/${item.BusinessDivisionId ? 'update' : 'create'}`;
        this.addSubscription(this.api.post(url, formData)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (_res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    this.loadBusinessDivisions();
                },
                error: (_error: any) => {
                    this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
                }
            }), 'updateDivisionSub');
    }


    deleteItem(item: BusinessDivision): void {
        this.loadingSubject.next(true);
        const formData = new FormData();
        if (item.BusinessDivisionId) {
            formData.append('BusinessDivisionId', `${item.BusinessDivisionId}`);
        }
        const url: string = `business-division/delete`;
        this.addSubscription(
            this.api.post(url, formData)
                .pipe(take(1))
                .subscribe({
                    next: () => {
                        this.loadBusinessDivisions();
                    },
                    error: (error: any) => {
                        this.loadingSubject.next(false);
                        switch (error.error?.statusCode) {
                            case 400:
                                this.toast.presentToast(error.error?.message, 2000);
                                break;
                            default:
                                this.toast.presentToast('There was an issue connecting to server. Please try again.', 4000);
                                break;
                        }
                    }
                }), 'deleteDivisionSub');
    }

}