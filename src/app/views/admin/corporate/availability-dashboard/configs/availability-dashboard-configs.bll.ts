import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { BaseBll } from '../../../../../commons/base.bll';
import { AreaType, Group, sensorAssets } from '../availability-dashboard.model';

@Injectable()
export class AvailabilityDashboardConfigsBll extends BaseBll {

    location: string;

    building: string;

    assets: any;

    floors: any[];

    allAreaTypes: AreaType[];

    private allBuildings: any[];

    private table: { [key: string]: Group[] } = {};

    private floorsSubject = new Subject<boolean>();
    public isFloorsLoading$ = this.floorsSubject.asObservable();

    private groupsSubject = new Subject<boolean>();
    public isGroupsLoading$ = this.groupsSubject.asObservable();

    private loadingSubject = new Subject<boolean>();
    public isLoading$ = this.loadingSubject.asObservable();

    private busySubject = new Subject<boolean>();
    public busy$ = this.busySubject.asObservable();

    private get selectedFloors(): string[] {
        return (this.floors || [])
            .filter((x: any) => x.selected)
            .map((x: any) => x.FloorId);
    }

    private get savedFloorSelections(): string[] {
        return (this.floors || [])
            .filter((x: any) => x.inAvailabilityDashboard == 1)
            .map((x: any) => x.FloorId);
    }

    private get isFloorSelectionChanged(): boolean {
        return this.selectedFloors.toString() != this.savedFloorSelections.toString();
    }

    get canSaveFloors(): boolean {
        return this.building && this.floors?.length > 0 && this.isFloorSelectionChanged;
    }

    get canViewDashboard(): boolean {
        return this.building && this.floors?.length > 0 && this.savedFloorSelections.length > 0;
    }

    get dataSource(): Group[] {
        return this.table.dataSource;
    }

    constructor(injector: Injector) {
        super(injector);
    }

    onLocationChanged(): void {
        if (this.allBuildings) {
            this.assets.buildings = this.allBuildings.filter(
                (x: any) => x.locationId == this.location
            );
        }
        this.building = null;
    }

    onBuildingChanged(): void {
        if (this.building) {
            if (this.floors?.length) {
                this.floors.length = 0;
            }
            this.loadFloors();
        }
    }

    private loadFloors(): void {
        this.floorsSubject.next(true);
        const url: string = `availability-dashboard/get-floors?buildingId=${this.building}`;
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.floorsSubject.next(false)))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    const floors = res?.items || [];
                    floors.forEach((x: any) => x.selected = x.inAvailabilityDashboard == 1);
                    this.floors = floors;
                },
                error: this.errorFn
            }), 'floorsSub');
    }

    loadAreaTypes(): void {
        this.groupsSubject.next(true);
        const url: string = 'assets/get-areatypes';
        this.addSubscription(this.api.get(url)
            .pipe(
                take(1),
                catchError((error: any) => {
                    this.groupsSubject.next(false);
                    return throwError(() => error);
                })
            )
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    this.allAreaTypes = (res?.data || []).sort(function compare(a: AreaType, b: AreaType) {
                        if (a.AreaTypeName < b.AreaTypeName) {
                            return -1;
                        }
                        if (a.AreaTypeName > b.AreaTypeName) {
                            return 1;
                        }
                        return 0;
                    });
                    this.loadGroups();
                },
                error: this.errorFn
            }), 'areaTypesSub');
    }

    loadSensorAssets(): void {
        this.loadingSubject.next(true);
        const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0';
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (res: sensorAssets) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    const assets = { locations: [], buildings: [], floors: [] };
                    assets.locations = res.data.map((obj) => {
                        return {
                            locationId: obj.locationId,
                            locationName: obj.locationName,
                        };
                    });
                    assets.buildings = res.data.map((obj) => {
                        return {
                            locationId: obj.locationId,
                            buildingId: obj.buildingId,
                            buildingName: obj.buildingName,
                        };
                    });

                    // filter assets to get unique obj
                    assets.locations = assets.locations.filter((thing, index) => {
                        const _thing = JSON.stringify(thing);
                        return (
                            index ===
                            assets.locations.findIndex((obj) => {
                                return JSON.stringify(obj) === _thing;
                            })
                        );
                    });

                    assets.buildings = assets.buildings.filter((thing, index) => {
                        const _thing = JSON.stringify(thing);
                        return (
                            index ===
                            assets.buildings.findIndex((obj) => {
                                return JSON.stringify(obj) === _thing;
                            })
                        );
                    });

                    this.allBuildings = assets.buildings;

                    if (this.location) {
                        assets.buildings = assets.buildings.filter((x: any) => x.locationId == this.location);
                    }

                    this.assets = assets;
                },
                error: this.errorFn
            }), 'assetsSub');
    }

    private loadGroups(): void {
        this.groupsSubject.next(true);
        const url: string = 'availability-dashboard/get-groups';
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.groupsSubject.next(false)))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    this.table.dataSource = res.items;
                },
                error: this.errorFn
            }), 'groupsSub');
    }

    getAreaTypes(group: Group): string {
        const ids = group.areaTypes;
        if (!ids?.length) return '';
        if (!this.allAreaTypes?.length) return ids.join(', ');
        return this.allAreaTypes.filter((x: AreaType) => ids.includes(x.AreaTypeId)).map(x => x.AreaTypeName).join(', ');
    }

    onSave(): void {
        this.busySubject.next(true);
        const url: string = `availability-dashboard/update-floors?buildingId=${this.building}&floorIds=${this.selectedFloors}`;
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.busySubject.next(false)))
            .subscribe({
                next: () => {
                    if (this.isDestroyed) {
                        return;
                    }
                    this.loadFloors();
                },
                error: this.errorFn
            }), 'updateFloorsSub');
    }

    deleteGroup(group: Group): void {
        this.loadingSubject.next(true);
        const url = `availability-dashboard/delete-group?AvailabilityGroupId=${group.AvailabilityGroupId}`;
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: () => {
                    this.loadAreaTypes();
                },
                error: this.errorFn
            }), 'deleteGroupSub');
    }

}
