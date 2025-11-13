export interface BookingReport {
  items: BookingReports[];
  message: string;
  statusCode: number;
}

export interface BookingReports {
  buildingName: string;
  floorName: string;
  areaName: string;
  StartTs: string;
  EndTs: string;
  username: string;
  areaTypeName: string;
  zoneName: string;
  UID: string;
  organizer: string;
  name: string;
  locationName: string;
  neighborhoodName: string;
  checkIn: string;
  delegates: string;
  amenities: string;
  status: string;
}

export interface BookngData {
  StartDate: string;
  EndDate: string;
  Location: string;
  Building: string;
  Floor: string;
  Neighborhood: string;
  Area: string;
  AreaType: string;
  Amenities?: string;
  User?: string;
  DelegatedBy?: string;
  CheckIn: string;
}
