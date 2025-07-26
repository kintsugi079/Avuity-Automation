export interface BookingRestrictionVM {
    id: string;
    name: string;
}

export interface BookingRestriction {
    UserGroupId: string;
    userGroupName: string;
}

export interface BookingRestrictionDetailVM extends BookingRestrictionVM {
    weeklyLimit: number;
    floors: string[];
    areaGroups: string[];
    allowOtherSite: boolean;
    weekdays: number[];
    weekdayNames: string[];
    users: { [key: string]: string };
}

export interface BookingRestrictionDetail extends BookingRestriction {
    UserGroupId: string;
    userGroupName: string;
    weekly_limit: number;
    floors: string[],
    areaGroups: string[];
    allowOtherSite: number;
    weekDays: string[];
    weekDayNo: number[];
    users: { [key: string]: string };
}

export interface FilterParams {
    name?: string;
}

export interface Floor {
    LocationId: string;
    locationName: string;
    BuildingId: string;
    buildingName: string;
    FloorId: string;
    floorName: string;
}

export interface AreaGroupInner {
    AreaGroupId: string;
    groupName: string;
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
}

export interface User {
    UserId: string;
    email: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    followStatus?: string;
    picture?: string;
}

export interface UserFilterParams {
    email?: string;
}
