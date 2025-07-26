import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';

@Injectable()
export class ViewNeighborhoodBll extends BaseBll {

  errorMessage: string;

  neighborhoodData: any = {};

  get hasError(): boolean {
    return !!this.errorMessage;
  }

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private neighborhood = new Subject<any>();
  public neighborhood$ = this.neighborhood.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadNeighborhood(id?: string): void {
    delete this.errorMessage;
    this.loadingSubject.next(true);
    const url: string = `neighborhood?NeighborhoodId=${id}`;
    this.addSubscription(this.api.get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.neighborhoodData = res.items;
          this.neighborhood.next(this.neighborhoodData);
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
      }), 'loadNeighborhoodSub');
  }

}
