export interface BookingDetails {
  date: Date,
  StartTs: Date,
  EndTs: Date,
  AreaId: string,
  areaName: string,
  LocationId: string,
  FloorId: Number,
  floorName: string,
  BuildingId: Number,
  buildingName: string,
  UserId: Number,
  username: string,
  firstName: string,
  lastName: string,
  email: string,
  timeZone: string;
  followStatus: string,
  picture: string,
}

export interface CommunityDetails {
  items: BookingDetails[];
}

export interface BuildingDetails {
  allowedFloors: string;
  data: Data[];
}

export interface Data {
  locationId: string;
  locationName: string;
  buildingId: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  floorCapacity: string;
  floorLevel: string;
  neighborhoods: string;
  advanceBookingDays: string;
  bookingLength: string;
}
