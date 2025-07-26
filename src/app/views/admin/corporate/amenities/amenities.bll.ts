import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { Amenity, AmenityVM } from './amenities.model';

@Injectable()
export class AmenitiesBll extends BaseBll {

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private amenitiesSubject = new Subject<Amenity[]>();
  public amenities$ = this.amenitiesSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadAmenities(): void {
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get('amenity')
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data = res?.items || [];
          this.amenitiesSubject.next(data);
        },
        error: this.errorFn
      }), 'amenitiesSub');
  }

  deleteAmenity(a: AmenityVM): void {
    this.loadingSubject.next(true);
    const url = 'amenity/delete';
    const formData = new FormData();
    formData.append('AmenityId', a.id);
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
          this.loadAmenities();
        },
        error: this.errorFn
      }), 'amenityDeleteSub');
  }

}
