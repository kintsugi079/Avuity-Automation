import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { AreaVM, AreasResponse, QueryParams } from './areas.model';

@Injectable()
export class AreasBll extends BaseBll {

  allowedLocations: string[] = [];
  
  exporting: boolean;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private areasSubject = new Subject<AreasResponse>();
  public areas$ = this.areasSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadAreas(params: QueryParams): void {
    this.loadingSubject.next(true);
    const url = this.appendFilters('area?', params);
    const isExport = params.is_export == 1;
    if (isExport) {
      this.exporting = true;
    }
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => {
        this.loadingSubject.next(false);
        if (isExport) {
          this.exporting = false;
        }
      }))
      .subscribe({
        next: (response: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.areasSubject.next({ response, isExport });
        },
        error: this.errorFn
      }), isExport ? 'areasExportSub' : 'areasSub');
  }

  deleteArea(area: AreaVM, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'area/delete';
    const formData = new FormData();
    formData.append('AreaId', area.id);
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
      }), 'areaDeleteSub');
  }

}
