export interface futureBookingReport {
  items: futureReports[];
  message: string;
  statusCode: number;
}
export interface futureReports {
  LocationId: number;
  emails: string;
  frequency: string;
  dayOfWeek: string;
  id: number;
  lastReport: string;
  isSent: number;
  locationName: string;
  reportTime: string;
  sendNow: number;
}

export interface UsageData {
  id: number;
  location: string;
  LocationId: number;
  reportTime: string;
  reportFrequency: string;
  dayOfWeek: string;
}

export interface frequencyData {
  name: string;
  value: string;
}
