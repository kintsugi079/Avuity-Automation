export interface BookingImageVM {
    locationId: string;
    location: string;
    buildingId: string;
    building: string;
    floorId: string;
    floor: string;
    areaId: string;
    area: string;
}

export interface BookingImage {
    LocationId: string;
    BuildingId: string;
    FloorId: string;
    AreaId: string;
    locationName: string;
    buildingName: string;
    floorName: string;
    areaName: string;
}

export interface BookingImageDetailVM extends BookingImageVM {
    bgImage: string;
    logoImage: string;
}

export interface BookingImageDetail extends BookingImage {
    BgImage: string;
    LogoImage: string;
}

export interface FilterParams {
    location?: string;
    building?: string;
    floor?: string;
    area?: string;
}

export function cleanValue(value: string): string | null {
    return value == '-1' ? null : value;
}
