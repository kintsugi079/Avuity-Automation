import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Neighborhood } from '../model';

@Injectable()
export class NeighborhoodsBll extends BaseBll {

  dataNeighborhoods: any = {};

  neighborhoodsArray: Neighborhood[] = []

  errorMessage: string;

  get dataSource(): any[] {
    return this.dataNeighborhoods.items || [];
  }

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private neighborhoods = new Subject<any>();
  public neighborhoods$ = this.neighborhoods.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadNeighborhoods(): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `neighborhood`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.dataNeighborhoods = res;
          this.neighborhoodsArray = res.items.sort((a, b) => {
            const idA = parseInt(a.id);
            const idB = parseInt(b.id);
            return idA - idB;
          });
          this.neighborhoods.next(this.neighborhoodsArray);
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'loadNeighborhoodsSub');
  }

  deleteNeighborhood(id: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const formData = new FormData();
    formData.append('NeighborhoodId', id);
    const url: string = `neighborhood/delete`;
    this.addSubscription(this.api.post(url, formData)
      .pipe(take(1), finalize(() => {
        this.loadNeighborhoods()
      }))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          if (res.statusCode == 200) {
            this.toast.showSnackbar({ message: 'Neighborhood Deleted Successfully.', panelClass: 'success' });
          }
        },
        error: (error: any) => {
          switch (error.error?.statusCode) {
            case 400:
              this.errorMessage = error.error?.message;
              this.toast.showSnackbar({ message: this.errorMessage, panelClass: 'error' });
              break;
            default:
              this.toast.showSnackbar({ message: 'There was an issue connecting to server. Please try again.', panelClass: 'error' });
              break;
          }
        }
      }), 'deleteNeighborhoodSub');
  }

  transform(data: any[], filterProperty: string, filter: string): any[] {
    const filterValue = filter.toLowerCase();
    return filterValue
      ? data.filter(item => item[filterProperty].toLowerCase().includes(filterValue))
      : data;
  }

  sort(sortProperty: string) {
    const sorted_data = this.neighborhoodsArray
    return sorted_data
      ? sorted_data.sort((a, b) => a[sortProperty].toLowerCase().localeCompare(b[sortProperty].toLowerCase()))
      : sorted_data;
  }

}
