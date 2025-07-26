export interface AreaDetails {
    BuildingId: number;
    FloorId: number;
    LocationId: number;
    UID;
    advanceBookingDays: number;
    amenities: Amenity[];
    areaCategory: string;
    areaDesc: string;
    areaGroup;
    areaId: number;
    areaName: string;
    areaTypeId: number;
    areaTypeName: string;
    bookingLength: number;
    buildingName: string;
    capacity: number;
    checkIn: boolean;
    enableTime: boolean;
    floorName: string;
    isFavorite: number;
    isPrivate: number;
    checkInTime: string;
    lastUsed: string;
    locationName: string;
    neighborhood;
    neighborhoodId;
    o365_name: string;
}

export interface FloorDetails {
    BuildingId: number;
    FloorId: number;
    LocationId: number;
    buildingName: string;
    capacity: number;
    checkIn: boolean;
    floorName: string;
    locationName: string;
}

export interface Amenity {
    AmenityId: number;
    Description: string;
    Name: string;
}
