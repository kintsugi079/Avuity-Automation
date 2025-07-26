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

export function getHeatMapSelectOptions(except) {
  let menu = [
    { key: 'time', label: "Time Used", icon: 'clock', unit: '%' },
    { key: 'avgOccupancy', label: "Average Occupancy", icon: 'people', unit: 'unit' },
    { key: 'avgCapacity', label: "Average People", icon: 'average', unit: 'unit' },
    { key: 'sound', label: "Sound", icon: 'volume-up', unit: 'dB' },
    { key: 'light', label: "Light", icon: 'lightbulb', unit: 'lux' },
    { key: 'temp', label: "Temperature", icon: 'thermometer', unit: '°F' },
    { key: 'humidity', label: "Humidity", icon: 'droplet', unit: '%' }
  ];
  return menu.filter(function (x) { return x.key !== except; });
}

export interface NestedTable {
  uid: string;
  id: string;
  name: string;
  level: number;
  hasChildren: boolean;
  areaCount: number;
  avgDayTime: string;
  avgHumidity : string;
  coldAreas : number;
  hotAreas : number;
  timeInHrCol : string;
  timeInHrHot : string;
  avgNightTime: string;
  children?: NestedTable[];
}