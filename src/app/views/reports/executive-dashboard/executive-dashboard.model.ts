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

export interface AreaType {
  AreaTypeId: string;
  AreaTypeName: string;
}

export interface AreaTypeInner {
  id: string;
  name: string;
}

export interface AreaCategory {
  AreaCategoryId: string;
  categoryName: string;
  capacity: string[];
  areaTypes: AreaTypeInner[];
}

export enum GroupBy {
  AreaCategory = 'AreaCategoryId',
  Neighborhood = 'NeighborhoodId'
}


