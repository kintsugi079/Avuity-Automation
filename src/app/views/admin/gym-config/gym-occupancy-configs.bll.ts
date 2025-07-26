import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../commons/base.bll';
import { baseUrl } from '../../../utils/utils';
import { GymConfig, OccupancyMap } from './gym-occupancy-configs.model';

@Injectable()
export class GymOccupancyConfigsBll extends BaseBll {

    maps: OccupancyMap[];

    private table: { [key: string]: GymConfig[] } = {};

    private loadingSubject = new Subject<boolean>();
    public isLoading$ = this.loadingSubject.asObservable();

    private busySubject = new Subject<boolean>();
    public busy$ = this.busySubject.asObservable();

    get dataSource(): GymConfig[] {
        return this.table.dataSource;
    }

    constructor(injector: Injector) {
        super(injector);
    }

    loadConfigs(updateMaps?: boolean): void {
        this.loadingSubject.next(true);
        const url: string = 'gym-occupancy-config';
        this.addSubscription(this.api.get(url)
            .pipe(
                take(1),
                finalize(() => {
                    this.loadingSubject.next(false);
                    if (updateMaps) {
                        this.loadMaps();
                    }
                })
            )
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    const data: GymConfig[] = (res?.items || [])
                        .sort((a: GymConfig, b: GymConfig) => {
                            const b1 = a.buildingName;
                            const b2 = b.buildingName;
                            const f1 = a.floorName;
                            const f2 = b.floorName;
                            return b1.localeCompare(b2) || f1.localeCompare(f2);
                        });
                    this.table.dataSource = data;
                },
                error: this.errorFn
            }), 'configsSub');
    }

    loadMaps(): void {
        this.busySubject.next(true);
        const url: string = 'gym-occupancy-config/get-maps';
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.busySubject.next(false)))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    this.maps = (res?.items || [])
                        .sort((a: OccupancyMap, b: OccupancyMap) => {
                            const m1 = a.mapName || '';
                            const m2 = b.mapName || '';
                            return m1.localeCompare(m2);
                        });
                },
                error: this.errorFn
            }), 'mapsSub');
    }

    deleteConfig(config: GymConfig): void {
        this.loadingSubject.next(true);
        const formData = new FormData();
        formData.append('MapId', config.MapId);
        const url = 'gym-occupancy-config/delete';
        this.addSubscription(this.api.post(url, formData)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: () => {
                    this.loadConfigs(true);
                },
                error: this.errorFn
            }), 'deleteConfigSub');
    }

    openMap(config: GymConfig): void {
        const url = `${baseUrl}/gym-occupancy?mapId=${config.MapId}`;
        window.open(url, '_blank');
    }

}
