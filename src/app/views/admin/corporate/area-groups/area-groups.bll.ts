import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { AreaGroup, AreaGroupVM } from './area-groups.model';

@Injectable()
export class AreaGroupsBll extends BaseBll {

  areaGroups: AreaGroupVM[]; // all data

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private areaGroupsSubject = new Subject<boolean>();
  public areaGroups$ = this.areaGroupsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadAreaGroups(): void {
    this.loadingSubject.next(true);
    const url: string = 'area-group';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.areaGroups = data.map((x: AreaGroup) => {
            return {
              id: x.id,
              name: x.groupName,
              locationId: x.LocationId,
              location: x.LocationName,
              buildingId: x.BuildingId,
              building: x.BuildingName,
              floorId: x.FloorId,
              floor: x.floorName,
              weekDays: x.weekDays
            };
          });
          this.areaGroupsSubject.next(true);
        },
        error: this.errorFn
      }), 'areaGroupsSub');
  }

  deleteAreaGroup(a: AreaGroupVM): void {
    this.loadingSubject.next(true);
    const url: string = 'area-group/delete';
    const formData = new FormData();
    formData.append('id', `${a.id}`);
    this.addSubscription(this.api.post(url, formData)
      .pipe(
        take(1),
        catchError((error: any) => {
          this.loadingSubject.next(false);
          return throwError(() => error);
        }))
      .subscribe({
        next: () => {
          if (this.isDestroyed) {
            return;
          }
          this.toast.showSnackbar({ message: 'Deleted successfully', panelClass: 'success' });
          this.loadAreaGroups();
        },
        error: this.errorFn
      }), 'areaGroupDeleteSub');
  }

}
