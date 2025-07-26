import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { AreaGroup, AreaGroupVM } from '../area-groups.model';

@Injectable()
export class AreaGroupDetailBll extends BaseBll {

  group: AreaGroupVM;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private groupSubject = new Subject<boolean>();
  public group$ = this.groupSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadGroupDetail(id: string): void {
    this.loadingSubject.next(true);
    this.addSubscription(
      this.api.get(`area-group?id=${id}`)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items = (res?.items || []).map((x: AreaGroup) => {
              return {
                id: x.id,
                name: x.groupName,
                locationId: x.LocationId,
                location: x.LocationName,
                buildingId: x.BuildingId,
                building: x.BuildingName,
                floorId: x.FloorId,
                floor: x.floorName,
                weekDays: x.weekDays,
                areas: x.areas
              };
            });
            this.group = items[0];
            this.groupSubject.next(true)
          },
          error: this.errorFn
        }), 'groupDetailSub');
  }

}
