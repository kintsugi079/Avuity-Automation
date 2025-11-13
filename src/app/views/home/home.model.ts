export interface BookingData {
  data?: Booking[];
  favorites?: Favorite[];
  generalAdmissions?: GeneralAdmission[];
}

export interface Booking {
  UID: string;
  buildingName: string;
  floorName: string;
  areaId: string;
  areaName: string;
  body: string;
  endDateTime: Date;
  startDateTime: Date;
  subject: string;
  timeZone: string;
  type: string;
  checkinStatus: string;
}

export interface GeneralAdmission {
  FloorId: string;
  Id: string;
  buildingName: string;
  date: string;
  floorName: string;
  locationName: string;
  checkinStatus: string;
}

export interface RemoveFavorite {
  message: string;
  statusCode: number;
  favorites: Favorite[];
}

export interface Favorite {
  buildingName: string;
  floorName: string;
  AreaId: string;
  areaName: string;
}

export interface CommunityFeed {
  groups: CommunityGroup[];
  feed: Feed[];
  message: string;
  statusCode: number;
}

export interface CommunityGroup {
  GroupId: number;
  GroupName: string;
  totalMembers: number;
}

export interface Feed {
  date: string;
  StartTs: string;
  EndTs: string;
  AreaId: number;
  areaName: string;
  FloorId: number;
  floorName: string;
  BuildingId: number;
  buildingName: string;
  UserId: number;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  followStatus: string;
  picture: string;
}
