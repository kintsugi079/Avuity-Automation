interface sensorData {
  advanceBookingDays: string;
  bookingLength: string;
  buildingId: string;
  buildingLatLng: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  locationId: string;
  locationName: string;
  neighborhoods: any[];
}

export interface sensorAssets {
  allowedFloors: string;
  data: sensorData[];
  include_all_locations: string;
  message: string;
  statusCode: number;
}

export interface DownSensorAreaVM {
  Location: string; // locationName
  Building: string; // buildingName
  Floor: string; // floorName
  Area: string; // areaName
  AreaType: string; // areaTypeName
  MotionZone: string; // motionZone
  Sensor: string // SensorId
  DownOn: string; // lastLogTs
}

export interface DownSensorArea {
  motionZone: string;
  MotionZoneId: string;
  SensorId: string;
  FloorId: string;
  floorName: string;
  BuildingId: string;
  buildingName: string;
  LocationId: string;
  locationName: string;
  AreaId: string;
  areaName: string;
  AreaTypeId: string;
  areaTypeName: string;
  lastLogTs: string;
}

export interface FilterParams {
  Area?: string; // areaName
  AreaType?: string; // areaTypeName
  MotionZone?: string; // motionZone
  Sensor?: string; // SensorId
}
