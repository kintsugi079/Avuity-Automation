export interface SensorMap {
    map: MapInfo;
    vuAiSensorLayers: VuAiSensorLayer[];
    vuAiGatewayLayers: VuAiGatewayLayer[];
    vuSensorLayers: VuSensorLayer[];
    areaLayers: AreaLayer[];
    count: Count;
    imageUpload: number;
    sensorManage: number;
    gatewayManage: number;
}

export interface MapInfo {
    MapId: string;
    FloorId: number;
    MapTypeId: number;
    mapName: string;
    floorplanImg: string;
    floorplanImgType: string;
    mapWidth: number;
    mapHeight: number;
    mapScale: number;
    assetEnabled: number;
}

export interface VuAiSensorLayer {
    LayerId: string;
    MapId: string;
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
    sensorName: string | null;
    sensorIP: string;
    NetworkId: string;
    is_down: string;
    sensorBatteryLvlCalc: string | null;
    batterySupport: string;
    lastLogTs: string;
    sensorChannel: string | null;
    status: string;
    firmware: string;
    SensorTypeName: string;
    image: string | null;
    image_capture_ts: string | null;
    interferenceCount: string;
    autoscanCount: string;
    isMonitored: string;
    statusMessage: string;
}

export interface Geometry {
    type: string;
    geometry: GeoType;
}

export interface GeoType {
    type: string;
    coordinates: number[];
}

export interface VuAiGatewayLayer {
    LayerId: string;
    MapId: string;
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
    geometry: Geometry;
    gatewayIP: string | null;
    gatewayChannel: string | null;
    ts: string | null;
    Id: string | null;
    status: string | null;
    gatewayName: string | null;
    sensors: string | null;
    is_down: string;
    gatewayType: string;
    updatedTs: string;
    ip: string | null;
    NetworkId: string;
    gatewayMAC: string | null;
    isMonitored: string;
}

export interface VuSensorLayer {
    LayerId: string;
    MapId: string;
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
    sensorName: string | null;
    sensorIP: string | null;
    NetworkId: string;
    is_down: string;
    sensorBatteryLvlCalc: string;
    batterySupport: string;
    lastLogTs: string;
    status: string | null;
    firmware: string | null;
    SensorTypeName: string;
    image: string | null;
    image_capture_ts: string | null;
    isMonitored: string;
    statusMessage: string;
}

export interface AreaLayer {
    LayerId: string;
    MapId: string;
    layerName: string;
    layerType: string;
    layerIcon: string | null;
    layerLatLng: string;
    layerBounds: string;
    AreaId: string;
    SensorId: string | null;
    GatewayId: string | null;
    attachedNodes: string | null;
    PersonnelId: string | null;
    geometry: Geometry;
    AreaName: string;
    isTrafficArea: string;
    areaTypeName: string;
    categoryName: string;
    motionZoneName: string;
    TabletSettingsId: string | null;
    lastHeartbeat: string | null;
}

export interface Count {
    [key: string]: number;
}
