export interface AreaVM {
  id: string;
  name: string;
  description: string;
  capacity: string;
  areaTypeId: string;
  areaType: string;
  areaGroupId: string;
  areaGroup: string;
  category: string;
  categoryId: string;
  locationId: string;
  location: string;
  buildingId: string;
  building: string;
  floorId: string;
  floor: string;
  o365Name: string;
  motionZoneId: string;
  motionZoneName: string;
  motionZone: string;
  sensor: string;
  neighborhoodId: string;
  neighborhood: string;
  departmentId: string;
  department: string;
  bookingStandardId: string;
  trafficArea: boolean;
  private: boolean;
  bookable: boolean;
  visible: boolean;
  spaceId: string;
  readonly useInternal: boolean;
}

export interface Area {
  AreaId: string;
  AreaTypeId: string;
  areaDesc: string;
  BuildingId: string;
  FloorId: string;
  areaName: string;
  capacity: string;
  DepartmentId: string;
  o365_name: string;
  inCount: string; //
  inCountResetTs: string; //
  occupancy: string;
  isVisible: string;
  isBookable: string;
  isTrafficArea: string;
  isPrivate: string;
  MotionZoneId: string;
  motionZoneName: string;
  motionZone: string;
  requires_approval: string; //
  booking_standard_id: string;
  group_id: string;
  groupName: string;
  neighborhoodId: string;
  neighborhoodName: string;
  maxAllowableOccupancy: string; //
  archive: string; //
  archiveDate: string; //
  areaTypeName: string;
  buildingName: string;
  floorName: string;
  departmentName: string;
  SensorId: string;
  AreaCategoryId: string;
  categoryName: string;
  amenities: string | Amenity[];
  LocationId: string;
  locationName: string;
  areaSpaceId: string;
}

export class QueryParams {
  page: number; // 1-based
  limit: number; // default 20
  is_export?: number;
  sort?: string; // sort column
  order?: string; // // sort direction
  filters?: FilterParams;

  constructor(isExport?: boolean) {
    if (isExport) {
      this.is_export = 1;
      return;
    }
    this.page = 1;
    this.limit = 10;
  }
}

export interface FilterParams {
  areaName?: string; // areaName
  capacity?: string; // capacity
  areaTypeName?: string; // areaTypeName
  buildingName?: string; // buildingName
  floorName?: string; // floorName
  motionZoneName?: string; // motionZoneName
  SensorId?: string; // SensorId
}

export interface AreasResponse {
  response: any;
  isExport: boolean;
}

export interface AreaDetailVM extends AreaVM {
  amenities: string | Amenity[];
  sensorData: Sensor[];
}

export interface AreaDetail extends Area {
  isMapped: string;
  sensorData: Sensor[];
}

export interface Amenity {
  AreaId: string;
  AmenityId: string;
  AmenityName: string;
}

export interface Sensor {
  SensorId: string;
  sensorName: string;
  lastLogTs: string;
  signalLvl: number;
  batteryLvl: number;
}

export interface AssociatedSensor {
  SensorId: string;
  AreaId: string;
}

export interface MotionZone {
  MotionZoneId: string;
  motionZoneName: string;
}

export interface Params {
  area?: string;
  building?: string;
  floor?: string;
  motionZone?: MotionZone;
}

export interface LayerGeom {
  MapId: string; // required
  layerName: string;
  layerType: string; // required
  layerBounds: string; // required
  layerLatLng: string; // required
  geometry: any; // required
}
