import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { AreaCategory, AreaCategoryVM } from './area-categories.model';

@Injectable()
export class AreaCategoriesBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private categoriesSubject = new Subject<AreaCategory[]>();
  public categories$ = this.categoriesSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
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
          this.categoriesSubject.next(data);
        },
        error: this.errorFn
      }), 'areaCategoriesSub');
  }

  deleteCategory(a: AreaCategoryVM): void {
    this.loadingSubject.next(true);
    const url: string = 'area-category/delete';
    const formData = new FormData();
    formData.append('AreaCategoryId', a.id);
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
          this.loadAreaCategories();
        },
        error: this.errorFn
      }), 'areaCategoryDeleteSub');
  }

}
