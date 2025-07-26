export interface Alert {
    alertId: number;
    alertName: string;
    startDate: string;
    endDate: string;
    startDateVM: string; // VM
    endDateVM: string; // VM
    startTime: string;
    endTime: string;
    alertTypeId: number;
}

export interface AlertDetail extends Alert {
    weekDays: string[];
    LocationId: string;
    locationName: string;
    areaCategoryId: string;
    areaCategoryName: string;
    buildings: any[]; // 'BuildingId', 'buildingName'
    floors: any[]; // 'FloorId', 'floorName'
    areaTypes: any[]; // 'AreaTypeId', 'areaTypeName'
    areas: any[]; // 'AreaId', 'areaName'
    alertTypeId: number;
    alertValue: string;
    alertValue2: string;
    alertSpecifier: string;
    emails: string[];
    phoneNumbers: string[];
    neighborhoodId: string;
}

export interface FilterParams {
    alertName?: string;
    startDate?: string;
    endDate?: string;
    startTime?: string;
    endTime?: string;
}

export interface InstanceFilterParams {
    alertName?: string;
    areaName?: string;
    inCount?: string;
    alertCreated?: string;
    alertCancelled?: string;
    cleanliness?: string;
}

export interface AlertInstance {
    instanceId: number;
    alertId: number;
    alertName: string;
    areaId: number;
    areaName: string;
    alertCreated: string;
    alertCancelled: string;
    complete: number;
    survey: { [key: string]: any };
    inCount: string;
    cleanliness: number;
}

export class SurveyLine {

    question: string;

    answer: string;

    constructor(source: any) {
        this.question = source.q;
        this.answer = source.a;
    }
}
