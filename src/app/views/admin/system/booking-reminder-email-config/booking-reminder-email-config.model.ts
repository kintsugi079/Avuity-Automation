export interface BookingReminder {
  id : string;
  LocationId : string;
  locationName : string;
  notifyTime : string;
  language : string;
  note : string;
  lastNotified : string;
}

export interface Location {
  LocationId : string;
  locationName : string;
  ZoneId : string;
  ZoneName : string;
}