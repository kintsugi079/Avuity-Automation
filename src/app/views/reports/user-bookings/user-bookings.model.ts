export interface BookingVM {
  StartDateTime: string;
  EndDateTime: string;
  User: string;
  Building: string;
  Floor: string;
  Area: string;
  AreaType: string;
  Amenities: string;
  cancelled: string;
  checkin: string;
  isGuest: boolean;
}

export interface Booking {
  StartDateTime: string;
  EndDateTime: string;
  User: string;
  Building: string;
  Floor: string;
  Area: string;
  AreaType: string;
  Amenities: string;
  gaDate: string;
  Id: string;
  UID: string;
  areaId: string;
  floorId: string;
  timeZone: string;
  pastBooking: boolean;
  checkInStatus: boolean;
  isCheckedIn: boolean;
  cancelled: string;
  checkin: string;
  isGuest: boolean;
}

export interface FilterParams {
  building?: string;
  floor?: string;
  area?: string;
  user?: string;
  isGuest?: number;
}

export class QueryParams {
  StartTs: string;
  EndTs: string;
  page: number; // 1-based
  limit: number; // default 10
  is_export?: number;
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

export interface BookingsResponse {
  response: any;
  isExport: boolean;
}
