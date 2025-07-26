export interface sensorAssets {
  allowedFloors: string;
  data: sensorData[];
  include_all_locations: string;
  message: string;
  statusCode: number;
}

export interface sensorData {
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

export interface neighborData {
  FloorId: string;
  id: string;
  name: string;
}

export interface mapData {
  areas: areas[];
  layers: layers[];
  map: map;
  message: string;
  statusCode: number;
}

export interface areas {
  AreaId: number;
  AreaTypeId: string;
  FloorId: number;
  areaCategory: string;
  areaGroup: string;
  areaName: string;
  areaTypeName: string;
  capacity: string;
  enableTime: string;
  isMapped: string;
  isPrivate: string;
  isTrafficArea: string;
  neighborhoodId: string;
  o365_name: string;
}

export interface layer {
  data: layers;
  isSensor: number;
  color: string;
  waiting: number;
  occupancy: number;
}

export interface layers {
  AreaId: number;
  AreaTypeId: number;
  LayerId: number;
  MapId: number;
  amenities: amenities[];
  areaName: string;
  areaTypeName: string;
  capacity: string;
  layerBounds: string;
  layerLatLng: string;
  layerName: string;
  layerType: string;
  neighborhoodId: number;
  neighborhoodName: string;
}

export interface map {
  FloorId: number;
  MapId: number;
  MapTypeId: number;
  assetEnabled: string;
  floorplanImg: string;
  floorplanImgType: string;
  mapHeight: string;
  mapName: string;
  mapScale: string;
  mapWidth: string;
}

export interface amenities {
  AmenityId: number;
  Name: string;
}

export interface items {
  items: data[];
}

export interface data {
  floorData: occupancyData[];
}

export interface occupancyData {
  AreaCategoryId: number;
  AreaId: number;
  AreaTypeId: number;
  BuildingId: number;
  FloorId: number;
  LocationId: number;
  avgOccupancy: number;
  avgPeople: string;
  avgUtilization: number;
  capacity: number;
  dbs: string;
  hrsUsed: number;
  humidity: string;
  lux: string;
  peakOccupancy: number;
  temp: string;
}
