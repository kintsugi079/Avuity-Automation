import { Injectable, Injector } from '@angular/core';
import { finalize, Subject, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { mapDetailData, MapDetail, MapDetailVM } from './maps.model';

@Injectable()
export class MapDetailBll extends BaseBll {

    building: string;

    floor: string;

    buildings: any[] = [];

    floors: any[] = [];

    private flow: string;

    private loadingSubject = new Subject<boolean>();
    public isLoading$ = this.loadingSubject.asObservable();

    private busySubject = new Subject<boolean>();
    public busy$ = this.busySubject.asObservable();

    get isCreationFlow(): boolean {
        return this.flow == 'create';
    }

    constructor(injector: Injector) {
        super(injector);
    }

    onBuildingChanged(value: any): void {
        this.building = value;
        this.floors = [];
        delete this.floor;
        if (this.building) {
            this.loadFloors();
        }
    }

    onFloorChanged(value: any): void {
        this.floor = value;
    }

    setFlow(flow: string): void {
        this.flow = flow;
    }

    loadMapDetail(id: string, onComplete: (map: MapDetailVM) => void): void {
        this.busySubject.next(true);
        this.addSubscription(
            this.api.get(`map?MapId=${id}`)
                .pipe(take(1), finalize(() => this.busySubject.next(false)))
                .subscribe({
                    next: (res: any) => {
                        if (this.isDestroyed) {
                            return;
                        }
                        const items = (res?.items || []).map((x: MapDetail) => mapDetailData(x));
                        const map = items[0];
                        if (onComplete) {
                            onComplete(map);
                        }
                    },
                    error: this.errorFn
                }), 'mapDetailSub');
    }

    loadBuildings(): void {
        this.loadingSubject.next(true);
        const url: string = 'building';
        this.addSubscription(this.api
            .get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    const items: any[] = res?.items || [];
                    this.buildings = items.sort((a, b) => (a.buildingName || '').localeCompare(b.buildingName));
                },
                error: this.errorFn
            }), 'buildingsSub');
    }

    private loadFloors(): void {
        const url: string = `floor?buildings=${this.building}`;
        this.addSubscription(this.api
            .get(url)
            .pipe(take(1))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    const items: any[] = res?.items || [];
                    this.floors = items.sort((a, b) => (a.floorName || '').localeCompare(b.floorName));
                    if (!this.isCreationFlow) {
                        return;
                    }
                    if (!items.length) {
                        return;
                    }
                    const arr = items.filter(x => !!x.MapId); // map created
                    if (items.length == arr.length) {
                        this.toast.showSnackbar(
                            {
                                message: 'No available floors to create map',
                                panelClass: 'warn'
                            }
                        );
                    }
                },
                error: this.errorFn
            }), 'floorsSub');
    }

}
