interface NeighborData {
  FloorId: string;
  id: string;
  name: string;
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

export interface SensorAssets {
  allowedFloors: string;
  data: SensorData[];
  include_all_locations: string;
  message: string;
  statusCode: number;
}

export interface TemperatureAlert {
  id: number;
  title: string;
  locationId: number;
  buildingId: number;
  floors: string;
  areas: string;
  idealValue: string;
  toleranceValue: string;
  emails: string;
  startTime: string;
  endTime: string;
  weekDays: string;
}

export interface TemperatureAlertInstance {
  id: string;
  alertId: string;
  zoneName: string;
  alertCreated: string;
  title: string;
  alertCancelled: string;
  avgtemperature: string;
  buildingName: string;
  floorName: string;
  areaName: string;
}

export interface Area {
  AreaId: string;
  FloorId: string;
  areaCategory: string;
  areaGroup: string;
  areaName: string;
  areaTypeId: string;
  areaTypeName: string;
  capacity: string;
  enableTime: string;
  isMapped: string;
  isPrivate: string;
  isTrafficArea: string;
  neighborhoodId: string;
}

export interface Amenity {
  AmenityId: string;
  Name: string;
}

export interface MapVM {
  FloorId: string;
  MapId: string;
  MapTypeId: string;
  assetEnabled: string;
  floorplanImg: string;
  floorplanImgType: string;
  mapName: string;
  mapScale: string;
  mapWidth: string;
  mapHeight: string;
}

export interface MapData {
  areas: Area[];
  layers: LayerData[];
  map: MapVM;
  message: string;
  statusCode: number;
}

export interface LayerData {
  LayerId: string;
  MapId: string;
  layerName: string;
  layerType: string;
  layerLatLng: string;
  layerBounds: string;
  AreaId: string;
  areaName: string;
  capacity: string;
  AreaTypeId: string;
  areaTypeName: string;
  neighborhoodName: string;
  neighborhoodId: string;
  amenities: Amenity[];
  is_sensor_down: number;
}

export interface Layer {
  data: LayerData;
  color?: number;
}

export interface ModalData {
  floor: string;
  areas?: Area[];
  mapName?: string;
}
