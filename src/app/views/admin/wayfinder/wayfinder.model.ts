export interface UserData {
    '#': string;
    'map':string;
    'logo-image': string;
    'bg-color': string;
    'btn-color': string;
    'font-color':string;
    'search-field':string;
    'reservable':string;
    'capacity':string;
    'amenities': string;
    'area-types':string;
    'actions':string;
  }

  export interface entryPoint {
    MapId: number;
    name: string;
    LatLng: string  
  }
  export interface mapList {
    MapId: number;
    mapName: string;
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


export interface layer {
  data: layerData;
  isSensor?: number;
  color?: number;
  waiting?: number;
  occupancy?: number;
}

export interface layerData {
  AreaId: string
  AreaTypeId: string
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
  userName?: string;
  userPicture?: string;
  previousLayerType?:string;
  neighborhoodId: number;
  neighborhoodName: string;
}

export interface amenity{
  AmenityId: number;
  Name: string;
  checked?: boolean;
}



export interface map{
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

export interface mapData{
  areas: area [];
  layers: layerData [];
  map: map;
  message: string;
  statusCode: number;
}

