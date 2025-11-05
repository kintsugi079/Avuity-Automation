
export interface Network {
  NetworkId: string;
  BuildingId: string;
  FloorId: string;
  NetworkTypeId: string;
  floorName: string;
  networkName: string;
  networkTypeName: string;
  otherFloors: string;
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
  networkName?: string; 
  network?: string; 
  floorName?: string; 
}

export interface NetworksResponse {
  response: any;
  totalCount: number;
}