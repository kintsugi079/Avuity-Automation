export interface LayerInfo {
  LayerId: string;
  layerName: string;
  layerType: string;
  layerIcon: string | null;
  layerLatLng: string;
  layerBounds: string;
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
  SensorId?: string;
  sensorName?: string;
  ip?: string;
  isMonitored?: string;
  isMapped?: string;
  area?: string;
  SensorTypeId?: string;
  NetworkId?: string;
  battery?: string;
  mode?: string;
}

export interface SensorsResponse {
  response: any;
  isExport?: boolean;
}

export class Note {
  id: string;
  SensorId: string;
  note: string;
  ts: string;
}

export interface SensorVM {
  SensorId: string;
  sensorName: string | null;
  NetworkId: string;
  SensorTypeId: string;
}

export interface Network {
  NetworkId: string;
  FloorId: string;
  networkName: string;
  NetworkTypeId: string;
  otherFloors: string;
}

export interface Area {
  AreaId: string;
  AreaTypeId: string;
  FloorId: string;
  areaName: string;
  isMapped: string;
  capacity: string;
  DepartmentId: string | null;
  o365_name: string | null;
  inCount: string;
  inCountResetTs: string | null;
  occupancy: string;
  isVisible: string;
  isBookable: string;
  isTrafficArea: string;
  isPrivate: string;
  areaDesc: string;
  MotionZoneId: string | null;
  requires_approval: string | null;
  booking_standard_id: string | null;
  group_id: string | null;
  neighborhoodId: string | null;
  maxAllowableOccupancy: string | null;
  archive: string;
  archiveDate: string | null;
  areaSpaceId: string | null;
}

export interface SensorType {
  SensorTypeId: string;
  sensorTypeName: string;
  sensorTypeDesc: string;
}

export interface Sensor {
  SensorId: string;
  NetworkId: string;
  SensorTypeId: string;
  GatewayId: string | null;
  gatewayPort: string | null;
  sensorCode: string;
  ip: string;
  isMapped: string;
  sensorStatus: string | null;
  signalLvl: string | null;
  batteryLvl: string;
  updatedTs: string | null;
  AreaId: string;
  lastMsgId: string | null;
  sensorName: string;
  lastReconDate: string | null;
  DepartmentId: string | null;
  notes: string | null;
  direction: string | null;
  rssiTolerance: string | null;
  lastMsgTs: string | null;
  lastLogTs: string;
  lastLogTsDiff: string;
  inCnt: string | null;
  outCnt: string | null;
  baseDbs: string | null;
  dbs: string | null;
  isParsing: string;
  isMonitored: string;
  isEnabled: string;
  firmware: string;
  adjoinedAreaId: string | null;
  humidity: string | null;
  lux: string | null;
  is_down: string;
  issue: any[];
  issue_notes: string | null;
  batterySupport: string;
  sensorBatteryLvlCalc: string;
  switch_and_port: string | null;
  interferenceCount: string;
  autoscanCount: string;
  sensorTypeName: string;
  networkName: string;
  areaName: string;
  sensorConfiguration: SensorConfiguration;
  vuaiSensor: VuAiSensor;
  layerGroup: LayerGroup[];
  timeZone: string;
  url_firmware: Firmware[];
  map: MapItem[];
  VUAI_ADV_CONFIG: number;
  MOTIONZONE_MAP_DEBUG_ENABLED: number;
  image_upload: number;
  vuMode: string;
  mode: string;
  sensorStatusMessages: string;
  lastNote: string;
}

export interface SensorConfiguration {
  SensorId: string;
  api_url: string;
  api_wifi: string;
  api_config: string;
  api_preview: string;
  mode: string;
  threshold: string;
  size: string;
  timeout: string;
  skipped_frames_thresh: string;
  door_x: string;
  door_y: string;
  sample_step_interval: string;
  diff_roi_distance: string;
  diff_trig_timeout: string;
  diff_trig_sensitivity: string;
  door_h: string;
  door_w: string;
  door_m: string;
  frequency: string;
  min_human_width: string;
  min_human_area: string;
  max_human_area: string;
  occupancy_min_blob: string;
  occupancy_max_blob: string;
  preview: string;
  firmware: string;
  reboot: string;
  wifi_file_size: string;
  wifi_command: string;
  debug: string;
  enable_audio: string;
  enable_wifi: string;
  enable_video: string;
  enable_api: string;
  image: string;
  min_brightness: string;
  debug_blur_intensity: string;
  enable_offline_cache: string;
  upload_enable: string;
  upload_url: string | null;
  api_models: string;
  api_process: string;
  wifi_ssid: string | null;
  wifi_password: string | null;
  mvmt_threshold: string;
  uptime: string | null;
  storage: string;
  ts: string;
}

export interface VuAiSensor {
  Id: string;
  SensorId: string;
  quantization: string;
  activities_interval: string;
  debug: string;
  image_upload: string;
  exposure: string;
  model: string;
  retry: string;
  mode: string;
  start_time: string;
  end_time: string;
  url_firmware: string;
  status: string | null;
  channel: string;
  power: string;
  camera_mask: string;
  ParentSensorId: string | null;
  nearest_1: string;
  nearest_2: string;
  nearest_3: string;
  acr: string;
  BatteryTypeId: string;
  is_over_active: string;
  re_battery: string;
  re_battery_date: string | null;
  used_amp_hours: string;
  VuAiSensorTypeId: string;
  repeatImageUpload: string;
  imageUploadTs: string | null;
  resolution: string;
  VuAiSensorTypeName: string;
}

export interface LayerGroup {
  MotionZoneId: string;
  motionZoneName: string;
  SensorId: string;
  layerType: string;
  layerLatLng: string;
  layerBounds: string;
  detectMotion: string;
  occupancy: string | null;
  lastMsgTs: string | null;
  geometry: Geometry;
}

export interface Geometry {
  type: string;
  geometry: GeometryDetails;
}

export interface GeometryDetails {
  type: string;
  coordinates: number[][][];
}

export interface Firmware {
  FirmwareLocation: string;
}

export interface MapItem {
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
  SensorId: string;
  GatewayId: string | null;
  attachedNodes: string | null;
  PersonnelId: string | null;
  geometry: Geometry;
}

interface LogProperties {
  old: any;
  attributes: any; // new data
}

export enum ActivityEvent {
  Create = 'created',
  Update = 'updated',
  Delete = 'deleted'
}

export interface ActivityLog {
  id: string;
  email: string;
  log_name: string;
  ts: string;
  event: ActivityEvent;
  properties: LogProperties;
}

export interface LastSensorMessage {
  ip: string;
  inCount: string;
  outCount: string;
  occupancy: string;
  uptime: string;
  ts: string;
  status: string;
  SensorId: string;
  messageTs: string;
  sensorStatus: string;
}

export class AdvanceVuAiSensor {
  VuAiSensorId: string;
  quantization: string;
  retry: string;
  model: string;
  url_firmware: string;
  used_amp_hours: string;
  resolution: number;
}
