export enum LayerContext {
    Area = 'area',
    Gateway = 'gateway',
    Sensor = 'sensor',
    Undefined_Sensor = 'undefined_sensor',
    Marker = 'marker' // sensor or gateway
}

export enum LayerDraw {
    Both = 'both', // default
    Image = 'image',
    Vector = 'vector',
    None = 'none'
}

export interface Layer {
    LayerId?: string;
    layerName?: string;
    layerType: string; // e.g. marker, circle, polygon, rectangle 
}

export interface LayerGeom extends Layer {
    MapId?: string;
    layerBounds: string;
    layerLatLng: string;
    geometry: any;
}

export interface LayerData extends Layer, Area, Sensor, Gateway {
    MapId: string;
    layerBounds: string;
    layerLatLng: string;
    geometry: any;
    AreaId: string;
    SensorId: string;
    GatewayId: string;
    areaName: string;
    isVisible: string;
    isBookable: string;
    isTrafficArea: string;
    areaTypeName: string;
    categoryName: string;
    motionZoneName: string;
    lastLogTs: string;
    sensorName: string;
    SensorTypeName: string;
    statusMessage: string;
    sensorIP: string;
    firmware: string;
    updatedTs: string;
    gatewayName: string;
    gatewayType: string;
    gatewayIP: string;
    gatewayChannel: string;
    isMapped: string | number;
    sensorAreaId: string;
    motionZoneSensorArea: string;
}

export interface FloorConfig {
    mode: number;
    activities_interval: number;
    start_time: string;
    end_time: string;
}

export interface FloorConfigVM {
    mapId: string;
    mode: number;
    interval: number;
    startTime: string;
    endTime: string;
    timeZone: string;
}

export interface Area {
    AreaId: string;
    areaName: string;
}

export interface AreaVM {
    id: string;
    name: string;
}

export interface Sensor {
    SensorId: string;
    sensorName: string;
    SensorTypeName: string;
}

export interface Gateway {
    GatewayId: string;
}

export interface FloorData {
    areas?: Area[];
    sensors?: Sensor[];
    gateways?: Gateway[];
}

export interface Area {
    AreaId: string;
    areaName: string;
}

export function mapFloorConfig(x: FloorConfig, timeZone: string, mapId: string): FloorConfigVM {
    return {
        mode: x.mode,
        interval: x.activities_interval,
        startTime: x.start_time,
        endTime: x.end_time,
        timeZone,
        mapId
    };
}

export class MapVM {

    image: string;

    width: number;

    height: number;

    constructor(source: any) {
        this.image = source.image;
        this.width = source.width / source.scale;
        this.height = source.height / source.scale;
    }
}
