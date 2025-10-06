
import { Injectable, Injector } from '@angular/core';
import { BehaviorSubject, finalize, Observable, take } from 'rxjs';
import { BaseBll } from '../../commons/base.bll';
import { group } from './groups.model';

@Injectable()
export class GroupsBll extends BaseBll {

    private loadingSubject: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
    private groups: BehaviorSubject<group[]> = new BehaviorSubject<group[]>(null);

    constructor(injector: Injector) {
        super(injector);
    }

    getGroupsData(): void {
        this.loadingSubject.next(true);
        const url: string = 'group/get-groups';
        this.api.get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe((res) => {
                if (res.statusCode == 200) {
                    const groupsData = res.data;
                    for (let [_k, group] of Object.entries(groupsData)) {
                        const members = group['members'];
                        group['members'] = [...new Set(members)];
                    }
                    this.groups.next(groupsData)
                }
            });
    }

    get isLoading$(): Observable<boolean> {
        return this.loadingSubject.asObservable();
    }

    get groups$(): Observable<group[]> {
        return this.groups.asObservable();
    }

}
