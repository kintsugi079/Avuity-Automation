export interface DownGatewayVM {
  gatewayId: string;
  switchAndPort: string;
  selectedStatus: string;
}

export interface DownGateway {
  GatewayId: string;
  switchAndPort: string;
  gatewayType: string;
  gatewayMAC: string,
  gatewayIP: string,
  ip: string;
  ipAddress: string;
  location:string;
  locationName: string,
  buildingName: string,
  floorName: String,
  sensorCount: string,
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
  GatewayId?: string; 
  switch_and_port?: string 
  gatewayType?: string
  FloorId?: string 
}

export interface DownGatewaysResponse {
  response: any;
  isExport: boolean;
}


export interface GatewayType {
  GatewayTypeId?: string;
  gatewayTypeName: string;
  gatewayTypeDesc?: string;
}
