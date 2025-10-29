
import { Injectable, Injector } from '@angular/core';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { group } from './groups.model';

@Injectable()
export class GroupsBll extends BaseBll {

    private loadingSubject = new Subject<boolean>();
    isLoading$ = this.loadingSubject.asObservable();

    private groupsSubject = new Subject<group[]>();
    groups$ = this.groupsSubject.asObservable();

    constructor(injector: Injector) {
        super(injector);
    }

    loadGroupsData(): void {
        this.loadingSubject.next(true);
        const url: string = 'group/get-groups';
        this.api.get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe((res) => {
                if (this.isDestroyed) {
                    return;
                }
                if (res.statusCode == 200) {
                    const groupsData = res.data || [];
                    for (let [_k, group] of Object.entries(groupsData)) {
                        const members = group['members'];
                        group['members'] = [...new Set(members)];
                    }
                    this.groupsSubject.next(groupsData);
                }
            });
    }

}
