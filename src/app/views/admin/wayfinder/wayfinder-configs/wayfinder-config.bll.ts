import { Injectable, Injector } from '@angular/core';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { WayfinderConfig, WayfinderConfigVM } from './wayfinder-configs.model';

@Injectable()
export class WayfinderConfigBll extends BaseBll {

  maps: any[];

  configs: any[];

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private configSubject = new Subject<WayfinderConfigVM>();
  public config$ = this.configSubject.asObservable();

  private configsSubject = new Subject<boolean>();
  public configs$ = this.configsSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  loadDetail(mapId: string): void {
    this.loadingSubject.next(true);
    const url: string = `way-finder/way-finders?MapId=${mapId}`;
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items = (res?.items || []).map((x: WayfinderConfig) => {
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
            const config = items[0];
            this.configSubject.next(config);
          },
          error: this.errorFn
        }), 'configDetailSub');
  }

  loadConfigs(loadMaps?: boolean, exclude?: boolean): void {
    this.loadingSubject.next(true);
    const url: string = 'way-finder/config-lists';
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => {
          if (loadMaps) {
            this.loadMaps(exclude);
          } else {
            this.loadingSubject.next(false);
          }
        }))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items: any[] = res?.items || [];
            this.configs = items.sort((a: any, b: any) => a.mapName.localeCompare(b.mapName));
            this.configsSubject.next(true);
          },
          error: this.errorFn
        }), 'configListSub');
  }

  private loadMaps(exclude?: boolean): void {
    this.loadingSubject.next(true);
    const url: string = 'way-finder/map-lists';
    this.addSubscription(
      this.api.get(url)
        .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
        .subscribe({
          next: (res: any) => {
            if (this.isDestroyed) {
              return;
            }
            const items: any[] = res?.items || [];
            if (exclude && this.configs.length) {
              const ids = this.configs.map(x => x.MapId);
              this.maps = items.filter(x => !ids.includes(x.MapId));
            } else {
              this.maps = items;
            }
          },
          error: this.errorFn
        }), 'mapListSub');
  }

}
