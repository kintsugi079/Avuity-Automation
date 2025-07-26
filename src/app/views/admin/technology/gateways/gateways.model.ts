export interface GatewayVM {
  GatewayId: string;
  gatewayName: string;
  NetworkId: string,
  gatewayCode: string,
  gatewayType: string
}

export interface Gateway {
  GatewayId: string;
  NetworkId: string;
  networkName: string;
  gatewayName: string;
  gatewayCode: string;
  gatewayMAC: string | null; // Handle null values
  gatewayModel: string;
  gatewayType: string;
  isMapped: string;
  signalLvl: string | null; // Handle null values
  power: string;
  switch_and_port: string | null; // Handle null values
  isMonitored: string;
  is_down: string;
  updatedTs: string;
  VUAI_ADV_CONFIG: number;
  vuaiGateway: VuaiGateway
}

export interface VuaiGateway {
  is_down: string;
  Id: string;
  Channel: string;
  Debug: string;
  UrlModels: string;
  UrlCount: string;
  UrlProcess: string;
  UrlFirmware: string;
  ip: string;
  ts: string;
  mvmt_threshold: string;
  reboot: string;
  uptime: string;
  status: string;
  sensors: string;
  firmware: string;
  device_access: string;
  img_processed: string;
  avg_proc: string;
  mac_address: string;
  assetEnabled: string;
  zerod: string | null;
  oned: string | null;
  multid: string | null;
  dNumLow: string | null;
  dNumMed: string | null;
  dNumHigh: string | null;
  updated_sensors: string;
  logging: string;
  enable_wifi: string;
  wifi_ssid: string | null;
  wifi_password: string | null;
  G_mvmt_threshold: number; 
  gmvmt_lower: number; 
  gmvmt_upper: number; 
  confidence_lower: number; 
  confidence_upper: number; 
  NMSThreshold: number; 
  EnhaNumer: number; 
  livefw: number;
}

export interface MapData {
  MapId: string;
  FloorId: string;
  MapTypeId: string;
  mapName: string;
  floorplanImg: string;
  floorplanImgType: string;
  mapWidth: string;
  mapHeight: string;
  mapScale: string;
  assetEnabled: string;
  LayerId: string;
  layerName: string;
  layerType: string;
  layerIcon: string | null;
  layerLatLng: string;
  layerBounds: string;
  AreaId: string | null;
  SensorId: string | null;
  GatewayId: string;
  attachedNodes: string | null;
  PersonnelId: string | null;
  geometry: MapGeometry;
}

export interface LayerInfo {
  LayerId: string;
  layerName: string;
  layerType: string;
  layerIcon: string | null;
  layerLatLng: string;
  layerBounds: string;
}

export interface Geometry {
  type: string;
  coordinates: number[];
}

export interface MapGeometry {
  type: string;
  geometry: Geometry;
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
  NetworkId?: string;
  gatewayName?: string;
  gatewayType?: string;
  power?: string;
  Channel?: string;
  ip?: string;
  isMonitored?: string;
  updatedTs?: string;
  mac_address?: string; // For vuai gateway
  gatewayMAC?: string; // For pir gateway
  status?: number;
  gatewayCode?: string;
  signalLvl?: string;
}

export interface GatewaysResponse {
  response: any;
  isExport: boolean;
}

export interface Network {
  NetworkId: string;
  networkName: string;
}

export class Note {
  id: string;
  GatewayId: string;
  note: string;
  ts: string;
}



