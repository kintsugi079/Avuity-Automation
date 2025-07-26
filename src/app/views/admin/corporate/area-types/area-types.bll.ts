import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { AreaCategory, AreaCategoryVM, AreaType, AreaTypeVM } from './area-types.model';

@Injectable()
export class AreaTypesBll extends BaseBll {

  areaTypes: AreaTypeVM[]; // all data

  areaCategories: AreaCategoryVM[] = [];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private areaTypesSubject = new Subject<boolean>();
  public areaTypes$ = this.areaTypesSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadAreaTypes(): void {
    this.loadingSubject.next(true);
    const url: string = 'area-type';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.areaTypes = data.map((x: AreaType) => {
            return {
              id: x.AreaTypeId,
              name: x.areaTypeName,
              description: x.areaTypeDesc,
              categoryId: x.AreaCategoryId,
              category: x.categoryName,
              useInCapacity: x.useInCapacity,
              useInCapacityPct: x.useInCapacityPct,
              timeout: x.timeout,
              image: x.image
            };
          });
          this.areaTypesSubject.next(true);
        },
        error: this.errorFn
      }), 'areaTypesSub');
  }

  loadAreaCategories(): void {
    this.loadingSubject.next(true);
    const url: string = 'area-category';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.areaCategories = data.map((x: AreaCategory) => {
            return {
              id: x.AreaCategoryId,
              name: x.categoryName,
              description: x.categoryDesc
            };
          });
        },
        error: this.errorFn
      }), 'areaCategoriesSub');
  }

  deleteAreaType(a: AreaTypeVM): void {
    this.loadingSubject.next(true);
    const url: string = 'area-type/delete';
    const formData = new FormData();
    formData.append('AreaTypeId', a.id);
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
          this.loadAreaTypes();
        },
        error: this.errorFn
      }), 'areaTypeDeleteSub');
  }

}
