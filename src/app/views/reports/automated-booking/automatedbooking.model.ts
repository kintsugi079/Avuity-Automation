export interface automatedBookingReport {
  items: weeklyReports[];
  message: string;
  statusCode: number;
}

export interface weeklyReports {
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
