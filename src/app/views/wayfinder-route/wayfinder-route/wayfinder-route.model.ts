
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
    temperature?: number | string;
    humidity?: number;
    sound?: number;
    light?: number;
    sensorStatus?: number;
    sensorStatusMessage?: string;
  }

  export interface layerData {
    AreaId: number
    AreaTypeId: number
    LayerId: number;
    MapId: number;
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
    neighborhoodId: number;
    neighborhoodName: string;
    is_sensor_down: number;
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

  export interface amenity{
    AmenityId: number;
    Name: string;
    checked?: boolean;
  }

  export interface areaType {
    AreaTypeId: number;
    AreaTypeName: string;
    checked?: boolean; 
}

export interface floor{
    buildingId: number,
    floorId: number,
    floorName: string
}

export interface building{
    buildingId: number,
    buildingName: string
    locationId: number
}

export interface location{
    locationId: number,
    locationName: string
}
export interface neighborhood{
    Id: number,
    neighborhoodName: string;
    checked?: boolean;
}
export interface assets{
    floors: floor[],
    buildings: building[],
    locations: location[],
}
