export interface dailyBookingReport {
  items: dailyReports[];
  message: string;
  statusCode: number;
}
export interface dailyReports {
  LocationId: number;
  booking: number;
  emails: string;
  id: number;
  lastReport: string;
  locationName: string;
  reportTime: string;
  sendNow: number;
  type: string;
}

export interface UsageData {
  id: number;
  location: string;
  LocationId: number;
  reportTime: string;
}
