export class GymConfig {
  MapId: string;
  buildingName: string;
  FloorId: string;
  floorName: string;
  bgColor: string;
  fontColor: string;
}

export interface layer {
  data: layerData;
  isSensor?: number;
  color?: number;
  waiting?: number;
  occupancy?: number;
  temperature?: number | string;
  humidity?: number;
  sound?: number;
  light?: number;
  sensorStatus?: number;
  sensorStatusMessage?: string;
}

export interface layerData {
  AreaId: string;
  AreaTypeId: string;
  LayerId: string;
  MapId: string;
  amenities: amenity[];
  areaName: string;
  areaTypeName: string;
  capacity: number;
  layerBounds: string;
  layerLatLng: string;
  layerName: string;
  layerType: string;
  userName: string;
  userPicture: string;
  previousLayerType: string;
  neighborhoodId: string;
  neighborhoodName: string;
  is_sensor_down: number;
}

export interface map {
  FloorId: number;
  MapId: number;
  MapTypeId: number;
  assetEnabled: number;
  floorplanImg: string;
  floorplanImgType: string;
  mapHeight: number;
  mapName: string;
  mapScale: number;
  mapWidth: number;
}

export interface mapData {
  areas: area[];
  layers: layerData[];
  map: map;
  message: string;
  statusCode: number;
}

export interface area {
  AreaId: number;
  FloorId: number;
  areaCategory: string;
  areaGroup: number;
  areaName: string;
  areaTypeId: number;
  areaTypeName: string;
  capacity: number;
  enableTime: boolean;
  isMapped: number;
  isPrivate: number;
  isTrafficArea: number;
  neighborhoodId: number;
  o365_name;
}

export interface amenity {
  AmenityId: number;
  Name: string;
  checked?: boolean;
}
