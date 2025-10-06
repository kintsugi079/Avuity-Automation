export interface SensorAssets {
  allowedFloors: string;
  data: SensorData[];
  include_all_locations: string;
  message: string;
  statusCode: number;
}

export interface SensorData {
  advanceBookingDays: string;
  bookingLength: string;
  buildingId: string;
  buildingLatLng: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  locationId: string;
  locationName: string;
  neighborhoods: Neighborhood[];
}

export interface Neighborhood {
  FloorId: string;
  id: string;
  name: string;
}


export interface AreaCount {
  cols: number;
  rows: number;
  name: string;
  used: number;
  total: number;
  peak: number;
  usedPercent: number;
  color?: string;
}


export interface LocationDetail {
  LocationId: string;
  locationName: string;
  avgAreaUsed: number;
  avgAreaWasted: number;
  totalAreaCount: number;
}

export interface BuildingTableRow {
  BuildingId: string;
  buildingName: string;
  avgAreaUsed: string;
  totalAreaCount: number;
  headcount?: number;
}

export interface SystemValue {
  min: number,
  max: number,
  color: string
}

export interface SystemParam {
  LOC_PERFORMANCE_LOW: SystemValue,
  LOC_PERFORMANCE_NORMAL: SystemValue,
  LOC_PERFORMANCE_WARNING: SystemValue
}

