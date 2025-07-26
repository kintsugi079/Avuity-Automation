export interface Area {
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
  o365_name: any;
}

export interface Layer {
  data: LayerData;
  isSensor?: number;
  color?: number;
  waiting?: number;
  occupancy?: number;
}

interface LayerData {
  AreaId: number;
  AreaTypeId: number;
  LayerId: number;
  MapId: number;
  amenities: Amenity[];
  areaName: string;
  areaTypeName: string;
  capacity: number;
  layerBounds: string;
  layerLatLng: string;
  layerName: string;
  layerType: string;
  userName?: string;
  userPicture?: string;
  previousLayerType: string;
  neighborhoodId: number;
  neighborhoodName: string;
}

interface Map {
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
  bookingStartTime: string;
  bookingEndTime: string;
}

export interface MapData {
  areas: Area[];
  layers: LayerData[];
  map: Map;
  message: string;
  statusCode: number;
}

export interface Amenity {
  AmenityId: number;
  Name: string;
  checked?: boolean;
}

export interface AreaType {
  AreaTypeId: number;
  AreaTypeName: string;
  checked?: boolean;
}

export interface Neighborhood {
  Id: number;
  neighborhoodName: string;
  checked?: boolean;
}

export interface EmergencyPersonnelBooking {
  areaId: number | string; // string in response
  areaName: string;
  UserId: string;
  name: string;
  picture: string;
}
