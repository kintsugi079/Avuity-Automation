import { Injectable, Injector } from '@angular/core';
import { catchError, finalize, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { MapsResponse, MapVM, QueryParams } from './maps.model';

@Injectable()
export class MapsBll extends BaseBll {

  maps: MapVM[]; // all data

  exporting: boolean;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private mapsSubject = new Subject<MapsResponse>();
  public maps$ = this.mapsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadMaps(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('map?', params);
    const isExport = params.is_export == 1;
    if (isExport) {
      this.exporting = true;
    }
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (response: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.mapsSubject.next({ response, isExport });
        },
        error: this.errorFn
      }), 'mapsSub');
  }

  deleteMap(a: MapVM, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'map/delete';
    const formData = new FormData();
    formData.append('MapId', a.id);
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
      }), 'mapDeleteSub');
  }

}
