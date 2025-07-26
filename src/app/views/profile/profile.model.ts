interface Favorite {
    AreaId: string;
    areaName: string;
}

export interface User {
    PersonnelId: number;
    UserGroupId: number;
    UserId: number;
    UserTypeId: number;
    auth_key: string;
    badge_number: string
    company: string;
    created_at: string;
    department: string;
    email: string;
    unitOfTempInF: number;
    favorites: Favorite;
    firstName: string;
    lastName: string;
    new_user_key: string;
    optIn: boolean;
    picture: string;
    status: number;
    updated_at: string;
    username: string;
    utype: string;
    role: string;
    access_token: string;
    bookingRestrictionName: string;
    passwordResetAt: string;
    useCustomDash: number;
    disableSessionLogout: number;
}

export interface LocationDetails {
    building: Building;
    floor: Floor;
    location: Location;
}

export interface Building {
    locationId: string;
    buildingId: string;
    buildingName: string;
}

export interface Floor {
    locationId: string;
    floorId: string;
    floorName: string;
}

export interface Location {
    locationId: string;
    locationName: string;
}
