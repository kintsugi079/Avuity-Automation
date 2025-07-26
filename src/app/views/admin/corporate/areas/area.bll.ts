import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { AssociatedSensor, MotionZone, Params } from './areas.model';

@Injectable()
export class AreaBll extends BaseBll {

  areaTypes: any[];

  buildings: any[];

  floors: any[];

  neighborhoods: any[];

  areaGroups: any[];

  departments: any[];

  motionZones: any[];

  amenities: any[];

  bookingStandards: any[];

  associatedSensors: AssociatedSensor[];

  public areasSubject = new Subject<boolean>();
  public areas$ = this.areasSubject.asObservable();

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
  }

  init(params: Params): void {
    this.loadAreaTypes();
    this.loadBuildings();
    this.onBuildingSelected(params);
    this.onFloorSelected(params);
    this.loadDepartments();
    this.loadBookingStandards();
    this.loadAmenities();
  }

  updateMotionZones(motionZone: MotionZone): void {
    const id = motionZone.MotionZoneId;
    if (!id) {
      return;
    }
    const list = [...(this.motionZones || [])];
    const found = list.find(x => x.MotionZoneId == id);
    if (found) {
      return;
    }
    list.push(motionZone);
    this.motionZones = list.sort((a: any, b: any) => a.MotionZoneId - b.MotionZoneId);
  }

  onBuildingSelected(params: Params): void {
    this.loadFloors(params.building);
    this.loadNeighborhoods(params.building);
  }

  onFloorSelected(params: Params): void {
    const floor = params.floor;
    this.loadAreaGroups(floor);
    this.loadMotionZones(floor, params.motionZone, params.area);
  }

  private loadAreaTypes(): void {
    if (this.areaTypes) {
      return;
    }
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get('area-type')
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const data: any[] = res?.items || [];
          this.areaTypes = data.sort((a: any, b: any) => a.AreaTypeId - b.AreaTypeId);
        },
        error: this.errorFn
      }), 'areaTypesSub');
  }

  private loadBuildings(): void {
    if (this.buildings) {
      return;
    }
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get('building')
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.buildings = res?.items || [];
        },
        error: this.errorFn
      }), 'buildingsSub');
  }

  private loadFloors(building: string): void {
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get(`floor/get-floors?buildingId=${building}`)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          this.floors = items.sort((a: any, b: any) => a.FloorId - b.FloorId);
        },
        error: this.errorFn
      }), 'floorsSub');
  }

  loadNeighborhoods(buildingId: string): void {
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get(`neighborhood/get-neighborhoods?BuildingId=${buildingId}`)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.neighborhoods = res?.items || [];
        },
        error: this.errorFn
      }), 'neighborhoodsSub');
  }

  private loadAreaGroups(floor: string): void {
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get(`area-group/get-area-groups?FloorId=${floor}`)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.areaGroups = res?.items || [];
        },
        error: this.errorFn
      }), 'areaGroupsSub');
  }

  loadDepartments(): void {
    if (this.departments) {
      return;
    }
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get('department')
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.departments = res?.items || [];
        },
        error: this.errorFn
      }), 'departmentsSub');
  }

  private loadMotionZones(floor: string, motionZone?: MotionZone, area?: string): void {
    this.loadingSubject.next(true);
    const motionZoneId = motionZone.MotionZoneId
    let url = `motion-zone/get-motionzones?FloorId=${floor}`;
    if (motionZoneId) {
      url = `${url}&MotionZoneId=${motionZoneId}`;
    }
    if (area) {
      url = `${url}&AreaId=${area}`;
    }
    this.addSubscription(this.api
      .get(url)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          const items: any[] = res?.items || [];
          this.motionZones = items.sort((a: any, b: any) => a.MotionZoneId - b.MotionZoneId);
          this.associatedSensors = res?.associatedSensors || [];
        },
        error: this.errorFn
      }), 'motionZonesSub');
  }

  loadBookingStandards(): void {
    if (this.bookingStandards) {
      return;
    }
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get('booking-standards')
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.bookingStandards = res?.items || [];
        },
        error: this.errorFn
      }), 'bookingStandardsSub');
  }

  private loadAmenities(): void {
    if (this.amenities) {
      return;
    }
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get('amenity')
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.amenities = res?.items || [];
        },
        error: this.errorFn
      }), 'amenitiesSub');
  }

}
