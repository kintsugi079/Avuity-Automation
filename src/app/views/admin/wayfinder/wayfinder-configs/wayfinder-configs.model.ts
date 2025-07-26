export interface WayfinderConfigVM {
    mapId: string;
    logo: string;
    bgColor: string;
    buttonColor: string;
    fontColor: string;
    showResRooms: string;
    showCapacity: string;
    showAmenities: string;
    showAreaTypes: string;
}

export interface WayfinderConfig {
    MapId: string;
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

export interface FilterParams {
    mapId?: string;
}
