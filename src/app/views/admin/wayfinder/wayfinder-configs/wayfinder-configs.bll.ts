import { Injectable, Injector } from '@angular/core';
import { catchError, finalize, Subject, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { WayfinderConfig, WayfinderConfigVM } from './wayfinder-configs.model';

@Injectable()
export class WayfinderConfigsBll extends BaseBll {

  configs: WayfinderConfigVM[]; // all data

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private configsSubject = new Subject<boolean>();
  public configs$ = this.configsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadConfigs(): void {
    this.loadingSubject.next(true);
    const url: string = 'way-finder/way-finders';
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          this.configs = items.map((x: WayfinderConfig) => {
            return {
              mapId: x.MapId,
              logo: x.logoImage,
              bgColor: x.bgColor,
              buttonColor: x.buttonColor,
              fontColor: x.fontColor,
              showResRooms: x.showResRooms,
              showCapacity: x.showCapacity,
              showAmenities: x.showAmenities,
              showAreaTypes: x.showAreaTypes
            };
          });
          this.configsSubject.next(true);
        },
        error: this.errorFn
      }), 'configsSub');
  }

  deleteConfig(mapId: string, onDelete: () => void): void {
    this.loadingSubject.next(true);
    const url: string = 'way-finder/delete-way-finder';
    const formData = new FormData();
    formData.append('MapId', mapId);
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
      }), 'deleteConfigSub');
  }

}
