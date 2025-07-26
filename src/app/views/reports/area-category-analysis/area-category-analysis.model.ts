export interface AreaCategory {
    AreaCategoryId: string;
    categoryName: string;
    capacity: string[];
    areaTypes: AreaTypeInner[];
    expanded?: boolean; // VM property
}

export interface AreaType {
    AreaTypeId: string;
    AreaTypeName: string;
    AreaCategoryId?: string;
}

export interface AreaTypeInner {
    id: string;
    name: string;
}

export interface AreaCategoryUtilization {
    AreaCategoryId: string;
    totalAreaCount: number;
    totalCapacity: number;
    usedAreaCount: number;
    totalUsedCapacity: number;
    areaUsedPerHour: number;
    avgPeoplePerHour: number;
}

export interface AreaCategoryUtilizationVM {
    AreaCategoryId: string;
    totalAreaCount: number;
    totalCapacity: number;
    usedAreaCount: number;
    totalUsedCapacity: number;
    areaUsedPerHour: number | string;
    avgPeoplePerHour: number | string;
    categoryName: string;  // VM property
    avgCapacity: number | string;  // VM property
    utilization: number | string;  // VM property
    performanceColor: string;  // VM property
    skeleton?: boolean; // VM property
}

export interface AreaTypeUtilization {
    AreaTypeId: string;
    totalAreaCount: number;
    totalCapacity: number;
    avgAreaUsed: number;
    peakAreaUsed: number;
    avgPeople: number;
    avgCapacity: number;
    avgUtilization: number;
    singleOccHour: number;
    totalOccHour: number;
}

export interface AreaTypeUtilizationVM {
    AreaTypeId: string;
    totalAreaCount: number;
    totalCapacity: number;
    avgAreaUsed: number;
    peakAreaUsed: number;
    avgPeople: number;
    avgCapacity: number;
    avgUtilization: number;
    singleOccHour: number;
    totalOccHour: number;
    areaTypeName: string; // VM property
    avgOccupancy: number | string; // VM property
    areaUtilization: number | string; // VM property
    occupancyColor: string; // VM property
    areaUsageColor: string; // VM property
    timeUsageColor: string; // VM property
    AreaCategoryId: string; // VM property
    selected?: boolean; // VM property
    skeleton?: boolean; // VM property
    loaded?: boolean; // VM property
}

export interface AreaCategoryUtilizations {
    range1?: AreaCategoryUtilizationVM[]; // VM property
    range2?: AreaCategoryUtilizationVM[]; // VM property
}

export interface AreaTypeUtilizations {
    range1?: { [key: string]: AreaTypeUtilizationVM[] }; // VM property
    range2?: { [key: string]: AreaTypeUtilizationVM[] }; // VM property
}

export interface Utilization {
    category?: AreaCategoryUtilizations; // VM property
    type?: AreaTypeUtilizations; // VM property
}

export interface AreaUtilization {
    AreaId: string;
    areaName: string;
    capacity: number;
    avgPeople: number;
    peakPeople: number;
    totalHrsUsed: number;
    avgOccupancy: number;
    avgHrsUsed: number;
    hrsWithSingleOccupant: number;
    avgTemp: number;
    amenities: any[];
}

export interface AreaUtilizationVM {
    AreaId: string;
    areaName: string;
    amenities: string; // VM property
    capacity: number;
    avgPeople: number;
    peakPeople: number;
    avgOccupancy: number;
    avgHrsUsed: number;
    hrsWith1Occupant: number;
    totalHrsUsed: number;
    avgTemp: number;
    performanceColor: string; // VM property
    position: number; // VM property
}
