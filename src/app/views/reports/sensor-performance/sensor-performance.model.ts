export interface SensorPerformanceVM {
  SensorId: string;
  SensorName: string;
  Network: string;
  Firmware: string;
  IP: string;
  Channel: string;
  AvgUptime: string;
  Battery: string;
  Total: string;
  ok: string;
  interference: string;
  autoScan: string;
  bootUp: string;
  corruptImg: string;
  camIssue: string;
  handShake: string;
  checkIn: string;
  configUpdate: string;
  SleepCheckIn: string;
  sensorFailed: string;
  packetReconstruction: string;
  insufficientLight: string;
  oversizeImage: string;
  unauthorisedSensor: string;
  otaUpdated: string;
  otaFailure: string;
  floorName: string;
  Status: string;
  lastLogTs: string;
}

export interface SensorPerformanceItem {
  SensorId: string;
  sensorName: string;
  network: string;
  firmware: string;
  ip: string;
  channel: string;
  avgUptime: string;
  battery: string;
  Total: string;
  ok: string;
  interference: string;
  autoScan: string;
  bootUp: string;
  corruptImg: string;
  camIssue: string;
  handShake: string;
  checkIn: string;
  configUpdate: string;
  SleepCheckIn: string;
  sensorFailed: string;
  packetReconstruction: string;
  insufficientLight: string;
  oversizeImage: string;
  unauthorisedSensor: string;
  otaUpdated: string;
  otaFailure: string;
  floorName: string;
  Status: string;
  lastLogTs: string;
}

export class QueryParams {
  page: number; // 1-based
  limit: number; // default 20
  is_export?: number;
  sort?: string;
  order?: string;
  filters?: FilterParams;

  constructor(isExport?: boolean) {
    if (isExport) {
      this.is_export = 1;
      return;
    }
    this.page = 1;
    this.limit = 10;
    this.sort = 'interference';
    this.order = 'desc';
  }
}

//Duplicate startTime and endTime found in query 
export interface FilterParams {
  SensorId?: string;
  ip?: string;
  //startTime?: string;
  //endTime?: string;
}

export interface SensorPerformanceResponse {
  response: any;
  isExport: boolean;
}

// assets types (copied to match assets/get-assets-with-sensors response)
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
