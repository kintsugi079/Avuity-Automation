export interface sensorAssets {
  allowedFloors: string;
  data: sensorData[];
  include_all_locations: string;
  message: string;
  statusCode: number;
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

interface neighborData {
  FloorId: string;
  id: string;
  name: string;
}

export interface data {
  data: data[];
  statusCode: string;
  totalDays: number;
  totalTime: number;
}
