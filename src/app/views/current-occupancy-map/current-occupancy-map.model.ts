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
  o365_name;
}

export interface Layer {
  data: LayerData;
  isSensor?: number;
  color?: number;
  waiting?: number;
  occupancy?: number;
  temperature?: string;
  humidity?: number;
  sound?: number;
  light?: number;
  sensorStatus?: number;
  sensorStatusMessage?: string;
}

export interface LayerData {
  AreaId: number
  AreaTypeId: number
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
  userName: string;
  userPicture: string;
  previousLayerType: string;
  neighborhoodId: number;
  neighborhoodName: string;
  is_sensor_down: number;
}

export interface Map {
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

export interface Floor {
  buildingId: number,
  floorId: number,
  floorName: string
}

export interface Building {
  buildingId: number,
  buildingName: string
  locationId: number
}

export interface location {
  locationId: number,
  locationName: string
}
export interface neighborhood {
  Id: number,
  neighborhoodName: string;
  checked?: boolean;
}

export interface assets {
  floors: Floor[],
  buildings: Building[],
  neighborhoods: neighborhood[],
  locations: location[],
  advanceBookingDays: number,
  bookingLength: number;
  capacity: number;
}


export interface WayfinderConfig {
  MapId: string;
  floorId: string;
  logoImage: string;
  logoImageType: string;
  bgColor: string;
  buttonColor: string;
  fontColor: string;
  showResRooms: string;
  showCapacity: string;
  showAmenities: string;
  showAreaTypes: string;
}

export interface MapConfig {
  BuildingId: string;
  FloorId: string;
  LocationId: string;
  MapId: string;
  MapTypeId: string;
  assetEnabled: string;
  buildingName: string;
  floorName: string;
  floorplanImg: string;
  floorplanImgType: string;
  locationName: string;
  mapHeight: number;
  mapName: string;
  mapScale: number;
  mapWidth: number;
}
