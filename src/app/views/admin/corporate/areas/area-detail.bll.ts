import { Injectable, Injector } from '@angular/core';
import { Subject, finalize, take } from 'rxjs';
import { BaseBll } from '../../../../commons/base.bll';
import { toBoolean } from '../../../../utils/utils';
import { AreaDetail, AreaDetailVM } from './areas.model';

@Injectable()
export class AreaDetailBll extends BaseBll {

  allowedLocations: string[] = [];

  area: AreaDetailVM;

  private loadingSubject = new Subject<boolean>();
  public isLoading$ = this.loadingSubject.asObservable();

  private areaSubject = new Subject<AreaDetailVM>();
  public area$ = this.areaSubject.asObservable();

  constructor(injector: Injector) {
    super(injector);
    this.storage.getAllowedLocations().then(x => this.allowedLocations = x || []);
  }

  loadAreaDetail(id: string): void {
    this.loadingSubject.next(true);
    this.addSubscription(this.api
      .get(`area?AreaId=${id}`)
      .pipe(take(1), finalize(() => this.loadingSubject.next(false)))
      .subscribe({
        next: (res: any) => {
          if (this.isDestroyed) {
            return;
          }
          this.area = this.mapArea(res);
          this.areaSubject.next(this.area);
        },
        error: this.errorFn
      }), 'areaDetailSub');
  }

  mapArea(res: any): AreaDetailVM {
    const items: AreaDetail[] = res?.item ? [res?.item] : (res?.items || []);
    const areas: AreaDetailVM[] = items.map((x: AreaDetail) => {
      return {
        id: x.AreaId,
        name: x.areaName,
        description: x.areaDesc,
        capacity: x.capacity,
        category: x.categoryName,
        categoryId: x.AreaCategoryId,
        areaType: x.areaTypeName,
        areaTypeId: x.AreaTypeId,
        areaGroup: x.groupName,
        areaGroupId: x.group_id,
        location: x.locationName,
        locationId: x.LocationId,
        building: x.buildingName,
        buildingId: x.BuildingId,
        floor: x.floorName,
        floorId: x.FloorId,
        o365Name: x.o365_name,
        useInternal: x.o365_name == x.AreaId,
        motionZone: x.motionZone,
        motionZoneName: x.motionZoneName,
        motionZoneId: x.MotionZoneId,
        sensor: x.SensorId,
        neighborhood: x.neighborhoodName,
        neighborhoodId: x.neighborhoodId,
        departmentId: x.DepartmentId,
        department: x.departmentName,
        bookingStandardId: x.booking_standard_id,
        trafficArea: toBoolean(x.isTrafficArea),
        bookable: toBoolean(x.isBookable),
        visible: toBoolean(x.isVisible),
        private: toBoolean(x.isPrivate),
        amenities: x.amenities,
        sensorData: x.sensorData,
        spaceId: x.areaSpaceId
      };
    });
    return areas[0];
  }

  signalLevelImage(level: number): string | undefined {
    if (level <= 100 && level > 75) {
      return 'signal_full.png';
    } else if (level <= 75 && level > 50) {
      return 'signal_3.png';
    } else if (level <= 50 && level > 25) {
      return 'signal_2.png';
    } else if (level <= 25 && level > 0) {
      return 'signal_1.png';
    } else if (level == 0) {
      return 'signal_none.png';
    }
    return undefined;
  }

  batteryLevelImage(level: number): string | undefined {
    if (level <= 100 && level > 80) {
      return 'battery_full.png';
    } else if (level <= 80 && level > 60) {
      return 'battery_4.png';
    } else if (level <= 60 && level > 40) {
      return 'battery_3.png';
    } else if (level <= 40 && level > 20) {
      return 'battery_2.png';
    } else if (level <= 20 && level > 0) {
      return 'battery_1.png';
    } else if (level == 0) {
      return 'battery_0.png';
    }
    return undefined;
  }

}
