import { Injectable, Injector } from '@angular/core';
import { Subject, catchError, finalize, take, throwError } from 'rxjs';
import { validateEmail } from '../../../../utils/forms';
import {
    celsiusToFahrenheit,
    celsiusToFahrenheitAbs,
    fahrenheitToCelsius,
    fahrenheitToCelsiusAbs,
    isNumeric
} from '../../../../utils/utils';
import { BaseAlertBll } from '../base.alert';
import { Area, SensorAssets, TemperatureAlert } from './temperature-alerts.model';

@Injectable()
export class TemperatureAlertsBll extends BaseAlertBll {

    editMode: boolean;

    alertId: number;

    alertTitle: string;

    idealTemp: string;

    tempChange: string;

    location: string;

    building: string;

    floor: string;

    selectedAreas: Area[] = [];

    assets: any;

    emails: string;

    tempInF: boolean = true;

    private allLocations: any[];

    private allBuildings: any[];

    private allFloors: any[];

    private table: { [key: string]: TemperatureAlert[] } = {};

    private loadingSubject = new Subject<boolean>();
    public isLoading$ = this.loadingSubject.asObservable();

    private busySubject = new Subject<boolean>();
    public busy$ = this.busySubject.asObservable();

    get dataSource(): TemperatureAlert[] {
        return this.table.dataSource;
    }

    get tempUnit(): string {
        return this.tempInF ? '°F' : '°C';
    }

    get selectedAreaCount(): number {
        return this.selectedAreas.length;
    }

    get valid(): boolean {
        return this.selectedAreaCount && this.weekdays.length && !!this.location && !this.errorEmail;
    }

    get errorEmail(): string | undefined {
        const emails = (this.emails || '').trim();
        if (!emails) {
            return '* Required';
        }
        const arr = emails.split(',');
        if (arr.some((x: string) => !validateEmail(x.trim()))) {
            return 'Invalid input';
        }
        return undefined;
    }

    constructor(injector: Injector) {
        super(injector);
        this.init();
    }

    private async init() {
        await this.storage.getUser().then((res: any) => {
            if (res) {
                this.tempInF = res.unitOfTempInF == 1;
            }
        });
        this.initFields();
    }

    private initFields(): void {
        this.idealTemp = this.tempInF ? '65' : '18.5';
        this.tempChange = this.tempInF ? '5' : '2.5';
    }

    private resetFields(): void {
        this.initTimes();
        this.initFields();
        this.alertTitle = null;
        this.location = null;
        this.building = null;
        this.floor = null;
        this.selectedAreas = [];
        this.weekdays = this.getWeekdays();
        this.emails = null;
    }

    getTemp(temp: string): string {
        if (!isNumeric(temp)) {
            return temp;
        }
        return this.tempInF ? temp : `${fahrenheitToCelsius(+temp)}`;
    }

    getTempAbs(temp: string): string {
        if (!isNumeric(temp)) {
            return temp;
        }
        return this.tempInF ? temp : `${fahrenheitToCelsiusAbs(+temp)}`;
    }

    getLocationName(id: number | string): string {
        return this.allLocations?.find(x => x.locationId == id)?.locationName || '';
    }

    getBuildingName(id: number | string): string {
        return this.allBuildings?.find(x => x.buildingId == id)?.buildingName || '';
    }

    getFloorName(id: number | string): string {
        return this.allFloors?.find(x => x.floorId == id)?.floorName || '';
    }

    onLocationChanged(): void {
        if (this.allBuildings) {
            this.assets.buildings = this.allBuildings.filter(
                (x: any) => x.locationId == this.location
            );
        }
        this.building = null;
        this.floor = null;
    }

    onBuildingChanged(): void {
        if (this.allFloors) {
            this.assets.floors = this.allFloors.filter(
                (x: any) => x.buildingId == this.building
            );
        }
        this.floor = null;
    }

    onSubmit(): void {
        this.busySubject.next(true);
        const alertTitle = this.alertTitle || '';
        const idealTemp = this.tempInF ? this.idealTemp : `${celsiusToFahrenheit(+this.idealTemp)}`;
        const tempChange = this.tempInF ? this.tempChange : `${celsiusToFahrenheitAbs(+this.tempChange)}`;
        const startTime = this.moment(this.startTime, 'hh:mm A').format('HH:mm:ss');
        const endTime = this.moment(this.endTime, 'hh:mm A').format('HH:mm:ss');
        const weekdays = this.weekdays.join();
        const areas = this.selectedAreas.map(x => x.AreaId).join();
        const floors = Array.from(new Set(this.selectedAreas.map(x => x.FloorId))).join();
        const emails = Array.from(new Set(this.emails.split(','))).join();
        const formData = new FormData();
        if (this.editMode) {
            formData.append('id', `${this.alertId}`);
        }
        formData.append('title', alertTitle);
        formData.append('idealValue', idealTemp);
        formData.append('toleranceValue', tempChange);
        formData.append('locationId', this.location);
        formData.append('buildingId', this.building);
        formData.append('floors', floors);
        formData.append('areas', areas);
        formData.append('startTime', startTime);
        formData.append('endTime', endTime);
        formData.append('weekDays', weekdays);
        formData.append('emails', emails);

        const url: string = 'temperature-alert/create-update-alert';
        this.addSubscription(this.api.post(url, formData)
            .pipe(take(1), finalize(() => this.busySubject.next(false)))
            .subscribe({
                next: (_res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    this.onReset();
                    this.loadAlerts();
                },
                error: this.errorFn
            }));
    }

    onReset(): void {
        this.editMode = false;
        delete this.alertId;
        this.resetFields();
    }

    loadSensorAssets(): void {
        this.loadingSubject.next(true);
        const url: string = 'assets/get-assets-with-sensors?include_all_locations=2&with_line_counter_sensor=0';
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (res: SensorAssets) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    const assets = { locations: [], buildings: [], floors: [] };
                    assets.locations = res.data.map((obj) => {
                        return {
                            locationId: obj.locationId,
                            locationName: obj.locationName
                        };
                    });
                    assets.buildings = res.data.map((obj) => {
                        return {
                            locationId: obj.locationId,
                            buildingId: obj.buildingId,
                            buildingName: obj.buildingName
                        };
                    });
                    assets.floors = res.data.map((obj) => {
                        return {
                            buildingId: obj.buildingId,
                            floorId: obj.floorId,
                            floorName: obj.floorName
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

                    assets.floors = assets.floors.filter((thing, index) => {
                        const _thing = JSON.stringify(thing);
                        return (
                            index ===
                            assets.floors.findIndex((obj) => {
                                return JSON.stringify(obj) === _thing;
                            })
                        );
                    });

                    this.allLocations = assets.locations;
                    this.allBuildings = assets.buildings;
                    this.allFloors = assets.floors;

                    if (this.location) {
                        assets.buildings = assets.buildings.filter((x: any) => x.locationId == this.location);
                    }

                    this.assets = assets;
                },
                error: this.errorFn
            }), 'assetsSub');
    }

    loadAlerts(): void {
        this.loadingSubject.next(true);
        const url: string = 'temperature-alert/get-alerts';
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    this.table.dataSource = res?.items || [];
                },
                error: this.errorFn
            }), 'alertsSub');
    }

    editAlert(alert: TemperatureAlert): void {
        this.loadingSubject.next(true);
        const id = alert.id;
        const url: string = `temperature-alert/get-alert?id=${id}`;
        this.addSubscription(this.api.get(url)
            .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
            .subscribe({
                next: (res: any) => {
                    if (this.isDestroyed) {
                        return;
                    }
                    if (!res?.data) {
                        return;
                    }
                    this.scrollToTop();
                    this.editMode = true;
                    this.alertId = id;
                    const alert = res.data;
                    this.alertTitle = alert.title;
                    this.idealTemp = this.getTemp(alert.idealValue);
                    this.tempChange = this.getTempAbs(alert.toleranceValue);
                    this.startTime = alert.startTime ? this.moment(alert.startTime, 'hh:mm A').format('hh:mm A') : null;
                    this.endTime = alert.endTime ? this.moment(alert.endTime, 'hh:mm A').format('hh:mm A') : null;
                    this.location = `${alert.locationId}`;
                    this.weekdays = alert.weekDays ? alert.weekDays.split(',') : [];
                    this.emails = alert.emails;
                    this.selectedAreas = alert.areas;
                    const to = setTimeout(() => {
                        if (this.isDestroyed) {
                            return;
                        }
                        this.building = `${alert.buildingId}`;
                        const ti = setTimeout(() => {
                            clearTimeout(ti);
                            if (this.isDestroyed) {
                                return;
                            }
                            this.onBuildingChanged();
                            this.floor = alert.floors.split(',')[0];

                        });
                        clearTimeout(to);
                    });
                },
                error: this.errorFn
            }), 'getAlertSub');
    }

    deleteAlert(alert: TemperatureAlert, onDelete: () => void): void {
        this.loadingSubject.next(true);
        const id = alert.id;
        const url: string = `temperature-alert/delete-alert?id=${id}`;
        this.addSubscription(this.api.post(url, null)
            .pipe(
                take(1),
                catchError((error: any) => {
                    this.loadingSubject.next(false);
                    return throwError(() => error);
                }))
            .subscribe({
                next: () => {
                    if (this.editMode && this.alertId == id) {
                        this.editMode = false;
                        delete this.alertId;
                    }
                    if (onDelete) {
                        onDelete();
                    }
                },
                error: this.errorFn
            }), 'alertDeleteSub');
    }

    private scrollToTop(): void {
        const panel = document.getElementById('formPanel');
        if (panel) {
            panel.scrollIntoView({ behavior: 'smooth' });
        }
        const field = document.getElementById('titleField');
        if (field) {
            field.focus({ preventScroll: true });
        }
    }

}
