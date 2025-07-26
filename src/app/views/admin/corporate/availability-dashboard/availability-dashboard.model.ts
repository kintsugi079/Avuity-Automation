interface neighborData {
  FloorId: string;
  id: string;
  name: string;
}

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
  neighborhoods: neighborData[];
}

export interface sensorAssets {
  allowedFloors: string;
  data: sensorData[];
  include_all_locations: string;
  message: string;
  statusCode: number;
}

export class Group {
  AvailabilityGroupId: number;
  name: string;
  color: string;
  isActive: number; // number 0/1
  iconImage: string; // string | ArrayBuffer | null;
  areaTypes: string[];
}

export interface AreaType {
  AreaTypeId: string;
  AreaTypeName: string;
  AvailabilityGroupId?: string;
}
