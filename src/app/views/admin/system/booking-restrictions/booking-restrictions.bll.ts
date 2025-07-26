import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Option, OptionGroup } from '../../../../views/shared/models/options';
import { AreaGroup, BookingRestriction, BookingRestrictionVM, Floor } from './booking-restrictions.model';

@Injectable()
export class BookingRestrictionsBll extends BaseBll {

  bookingRestrictions: BookingRestrictionVM[]; // all data

  floors: Floor[];

  floorOptions: OptionGroup[];

  areaGroups: AreaGroup[];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private bookingRestrictionsSubject = new Subject<boolean>();
  public bookingRestrictions$ = this.bookingRestrictionsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadBookingRestrictions(): void {
    this.loadingSubject.next(true);
    const url: string = 'booking-restriction';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          const data: BookingRestrictionVM[] = items.map((x: BookingRestriction) => {
            return {
              id: x.UserGroupId,
              name: x.userGroupName
            };
          });
          this.bookingRestrictions = data.sort((a, b) => (a.name || '').localeCompare(b.name));
          this.bookingRestrictionsSubject.next(true);
        },
        error: this.errorFn
      }), 'bookingRestrictionsSub');
  }

  loadFloors(locations: string[]): void {
    this.loadingSubject.next(true);
    const url: string = locations?.length ? `floor?locations=${locations}` : 'floor';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const groups = [];
          const items: Floor[] = res?.items || [];
          this.floors = items;
          const buildings = [...new Set(items.map(x => x.BuildingId))];
          for (let i = 0; i < buildings.length; i++) {
            const building = buildings[i];
            const group: OptionGroup = { name: '', options: [] };
            let x: Floor;
            for (let i = 0; i < items.length; i++) {
              const item = items[i];
              if (item.BuildingId == building) {
                x = item;
                const option: Option = {
                  value: item.FloorId,
                  name: item.floorName
                };
                group.options.push(option);
              }
            }
            group.name = x.locationName + ' > ' + x.buildingName;
            groups.push(group);
          }
          this.floorOptions = groups.sort((a, b) => (a.name || '').localeCompare(b.name));
        },
        error: this.errorFn
      }), 'floorsSub');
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
          this.areaGroups = res?.items || [];
        },
        error: this.errorFn
      }), 'areaGroupsSub');
  }

  deleteBookingRestriction(restriction: BookingRestrictionVM, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'booking-restriction/delete';
    const formData = new FormData();
    formData.append('UserGroupId', restriction.id);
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
          if (onDelete) {
            onDelete();
          }
        },
        error: this.errorFn
      }), 'bookingRestrictionDeleteSub');
  }

}
