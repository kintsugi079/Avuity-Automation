
import { Injectable } from '@angular/core';
import { BehaviorSubject, finalize, Observable, take } from 'rxjs';
import { ApiService } from '../../services/api/api.service';
import { group } from './groups.model';

@Injectable()
export class GroupsBll {

    private isLoading: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(false);
    private groups: BehaviorSubject<group[]> = new BehaviorSubject<group[]>(null);

    constructor(private api: ApiService) { }

    getGroupsData(): void {
        this.isLoading.next(true);
        const url: string = 'group/get-groups';
        this.api.get(url)
            .pipe(take(1), finalize(() => this.isLoading.next(false)))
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
        return this.isLoading.asObservable();
    }

    get groups$(): Observable<group[]> {
        return this.groups.asObservable();
    }

}
