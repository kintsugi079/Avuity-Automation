export interface WebhookVM {
    id: string;
    location: string;
    locationId: string;
    building: string;
    buildingId: string;
    floors: string[];
    endpoint: string;
    type: string;
    reportTime: string;
    frequency: string;
    dayOfWeek: string;
    groupBy: string;
}

export interface Webhook {
    WebhookConfigId: string;
    LocationId: string;
    locationName: string;
    BuildingId: string;
    buildingName: string;
    floors: string[];
    endpoint: string;
    Type: string;
    reportTime: string;
    frequency: string;
    dayOfWeek: string;
    groupBy: string;
}

export enum WebhookType {
    Historical = 'historical',
    RealTime = 'real-time'
}

export enum ReportFrequency {
    Daily = 'daily',
    Weekly = 'weekly'
}

export interface FilterParams {
    location?: string;
    building?: string;
    type?: string;
    reportTime?: string;
    frequency?: string;
}
