export interface assets {
  allowedFloors: string;
  data: assetsData[];
  message: string;
  statusCode: number;
}

export interface assetsData {
  advanceBookingDays: number;
  bookingLength: number;
  buildingId: number;
  buildingName: string;
  floorCapacity: number;
  floorId: number;
  floorLevel: number;
  floorName: string;
  locationId: number;
  locationName: string;
}
