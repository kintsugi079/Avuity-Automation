export interface DownSensorVM {
  sensorId: string;
  sensorName: string;
  selectedStatus: string;
}

export interface DownSensor {
  SensorId: string;
  SensorName: string;
  ip: string;
  networkName: string,
  firmware: string,
  batteryLvl: string,
  sensorTypeName: String,
  status: string[],
  sensorNote: string,
  lastLogTs: string,
  updatedTs: string,
}

export class QueryParams {
  page: number; // 1-based
  limit: number; // default 20
  is_export?: number;
  sort?: string; // sort column
  order?: string; // // sort direction
  filters?: FilterParams;

  constructor(isExport?: boolean) {
    if (isExport) {
      this.is_export = 1;
      return;
    }
    this.page = 1;
    this.limit = 10;
  }
}

export interface FilterParams {
  SensorId?: string; // SensorId
  networkName?: string // networkName
  SensorTypeId?: string //sensorTypeName
  FloorId?: string //form query params
}

export interface DownSensorsResponse {
  response: any;
  isExport: boolean;
}

export interface AreaDetailVM extends DownSensorVM {
  mapped: boolean;
  amenities: string | Amenity[];
  sensorData: Sensor[];
}

export interface AreaDetail extends DownSensor {
  isMapped: string;
  sensorData: Sensor[];
}

export interface Amenity {
  AreaId: string;
  AmenityId: string;
  AmenityName: string;
}

export interface Sensor {
  SensorId: string;
  sensorName: string;
  lastLogTs: string;
  signalLvl: number;
  batteryLvl: number;
}

export interface Params {
  building?: string;
  floor?: string;
  motionZone?: string;
}

export interface SensorType {
  SensorTypeId?: string;
  sensorTypeName: string;
  sensorTypeDesc?: string;
}
