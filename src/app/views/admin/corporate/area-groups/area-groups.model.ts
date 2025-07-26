export interface AreaGroupVM {
    id: string;
    name: string;
    locationId: string;
    location: string;
    buildingId: string;
    building: string;
    floorId: string;
    floor: string;
    weekDays: string[],
    areas?: Area[]; // for detail
}

export interface AreaGroup {
    id: string;
    groupName: string;
    LocationId: string;
    LocationName: string;
    BuildingId: string;
    BuildingName: string;
    FloorId: string;
    floorName: string;
    weekDays: string[],
    areas?: Area[]; // for detail
}

export interface Area {
    AreaId: string; // available for detail
    AreaName: string; // available for detail
    group_id: string;
    groupName: string;
    AreaTypeId: string;
    areaTypeName: string;
}

export interface FilterParams {
    name?: string;
    location?: string;
    building?: string;
    floor?: string;
}

export interface AreaFilterParams {
    AreaName?: string;
    areaTypeName?: string;
}
