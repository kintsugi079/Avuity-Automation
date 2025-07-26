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

export interface OccupancySensorVM {
  SensorId: string;
  SensorName: string;
  Network: string;
  Firmware: string;
  IP: string;
  Channel: string;
  Total: string;
  OK: string;
  Interference: string;
  Rescan: string;
  LensIssue: string;
  AvgUptime: string;
  Battery: string;
  sensorTxDate: string;
}

export interface OccupancySensor {
  SensorId: string;
  sensorName: string;
  Status: string;
  network: string;
  firmware: string;
  ip: string;
  floorName: string;
  channel: string;
  Total: string;
  OK: string;
  Interference: string;
  Rescan: string;
  CameraIssue: string;
  uptime: string;
  voltage: string;
  lastLogTs: string;
  avgUptime: string;
  battery: string;
  sensorTxDate: string;
}

export class QueryParams {
  page: number; // 1-based
  limit: number; // default 20
  is_export?: number;
  sort?: string; // sort column (default 'Interference')
  order?: string; // // sort direction (default 'desc')
  filters?: FilterParams;

  constructor(isExport?: boolean) {
    if (isExport) {
      this.is_export = 1;
      return;
    }
    this.page = 1;
    this.limit = 10;
    this.sort = 'Interference';
    this.order = 'desc';
  }
}

export interface FilterParams {
  SensorId?: string; // SensorId
  ip?: string; // ip
}

export interface OccupancySensorsResponse {
  response: any;
  isExport: boolean;
}
