export interface SensorAssets {
  allowedFloors: string;
  data: SensorData[];
  include_all_locations: string;
  message: string;
  statusCode: number;
}

interface SensorData {
  advanceBookingDays: string;
  bookingLength: string;
  buildingId: string;
  buildingLatLng: string;
  buildingName: string;
  floorId: string;
  floorName: string;
  locationId: string;
  locationName: string;
  neighborhoods: NeighborData[];
}

interface NeighborData {
  FloorId: string;
  id: string;
  name: string;
}
