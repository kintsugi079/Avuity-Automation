export interface Area {
  AreaId: number;
  areaName: string;
  neighborhoodId: number;
  o365_name: any;
}

export interface LayerData {
  AreaId: number;
  AreaTypeId: number;
  LayerId: number;
  amenities: Amenity[];
  areaName: string;
  capacity: number;
  layerBounds: string;
  layerLatLng: string;
  layerName: string;
  layerType: string;
  neighborhoodId: number;
  previousLayerType?: string;
  userName?: string;
  userPicture?: string;
}

export interface Layer {
  data: LayerData;
  color?: number;
  waiting?: number;
  occupancy?: number;
}

export interface Floor {
  LocationId: string;
  locationName: string;
  BuildingId: string;
  buildingName: string;
  bookingStartTime: string;
  bookingEndTime: string;
  FloorId: string;
  floorName: string;
  timezone: string;
  isAllowed: boolean;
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
  floor: Floor;
  map: Map;
}

export interface Amenity {
  AmenityId: number;
  Name: string;
}

export interface AreaType {
  AreaTypeId: number;
  AreaTypeName: string;
}

export interface Neighborhood {
  Id: number;
  neighborhoodName: string;
}

export interface EmergencyPersonnelBooking {
  areaId: number | string; // string in response
  areaName: string;
  UserId: string;
  name: string;
  picture: string;
}
