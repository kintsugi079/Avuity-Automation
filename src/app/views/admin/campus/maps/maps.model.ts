import { toBoolean } from '../../../../utils/utils';

export interface MapVM {
    id: string;
    name: string;
    floorId: string;
    floor: string;
    buildingId: string;
    building: string;
    locationId: string;
    location: string;
    entries?: string[];
}

export interface Map {
    MapId: string;
    mapName: string;
    FloorId: string;
    floorName: string;
    BuildingId: string;
    buildingName: string;
    LocationId: string;
    locationName: string;
    entries?: string[];
}

export interface MapDetailVM extends MapVM {
    typeId: string;
    image: string; // image url
    width: number;
    height: number;
    scale: number;
    assetEnabled: boolean;
    imageUpdated?: boolean;
}

export interface MapDetail extends Map {
    MapTypeId: string;
    floorplanImg: string; // image url
    mapWidth: number;
    mapHeight: number;
    mapScale: number;
    assetEnabled: string;
}

export class QueryParams {
    page: number; // 1-based
    limit: number; // default 20
    is_export?: number;
    sort?: string; // sort column
    order?: string; // // sort direction
    filters?: FilterParams;

    constructor(isExport?: boolean) {
        if (isExport) {
            this.is_export = 1;
            return;
        }
        this.page = 1;
        this.limit = 10;
    }
}

export interface FilterParams {
    mapName?: string;
}

export interface MapsResponse {
    response: any;
    isExport: boolean;
}

function getImageUrl(url: string): string {
    return url ? `${url}&ts=${Date.now()}` : url;
}

export function mapDetailData(x: MapDetail): MapDetailVM {
    return {
        id: x.MapId,
        name: x.mapName,
        floorId: x.FloorId,
        floor: x.floorName,
        buildingId: x.BuildingId,
        building: x.buildingName,
        locationId: x.LocationId,
        location: x.locationName,
        typeId: x.MapTypeId,
        image: getImageUrl(x.floorplanImg),
        width: x.mapWidth,
        height: x.mapHeight,
        scale: x.mapScale,
        assetEnabled: toBoolean(x.assetEnabled)
    };
}
