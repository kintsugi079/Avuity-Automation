export interface Location {
  LocationId: string;
  locationName: string;
  ZoneId: string;
  ZoneName: string;
  buildings: Building[];
  locationSpaceId: string;
  anonymizeBookingData: string;
  anonymizeAfterDays: string;
  anonymizeRetentionDays: string;
}

export interface ResLocation {
  items: Location[];
  message: string;
  statusCode: number;
}

export interface Building {
  BuildingId: string;
  LocationId: string;
  buildingSpaceId: string;
  buildingName: string;
  sqFtRate: string;
  latlng: string;
  buildingIdx: string;
  isActive: string; // 0/1
  bookingDays: string;
  bookingTime: string;
  distance_ratio: string;
  floor_separation: string;
  checkInTimeLimit: string;
  report_data: string;
  address: string;
  locationName: string;
  floors: Floor[];
  bookingStartTime: string;
  bookingEndTime: string;
  headcount?: string;
}

export interface ResBuilding {
  items: Building[];
  message: string;
  statusCode: number;
}

export interface Floor {
  FloorId: string;
  BuildingId: string;
  LocationId: string;
  floorSpaceId: string;
  locationName: string;
  floorName: string;
  totalSpaces: string;
  availableSpaces: string;
  isMapped: boolean;
  floorLevel: string;
  capacity: string;
  booking: string;
  buildingName: string;
  MapId: string;
  mapName: string;
  autoCancelOverride: string;
}

export interface ResFloor {
  items: Floor[];
  message: string;
  statusCode: number;
}

export interface Neighborhood {
  id: string;
  neighborhoodName: string;
  BuildingId: string;
  maxAllowableOccupancy: string;
  directoryListing: string;
  floorName: string;
  buildingName: string;
  areas: any;
  headcount?: string;
}
