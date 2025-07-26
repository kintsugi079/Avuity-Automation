export interface AreaCategoryVM {
    id: string;
    name: string;
    description: string;
}

export interface AreaCategory {
    AreaCategoryId: string;
    categoryName: string;
    categoryDesc: string;
}

export interface AreaTypeVM {
    id: string;
    name: string;
    description: string;
    categoryId: string;
    category: string;
    useInCapacity: string;
    useInCapacityPct: string;
    timeout: string;
    image: string;
}

export interface AreaType {
    AreaTypeId: string;
    areaTypeName: string;
    areaTypeDesc: string;
    AreaCategoryId: string;
    categoryName: string;
    timeout: string;
    image: string;
    useInCapacity: string;
    AvailabilityGroupId: string;
    AggregateTypeId: string;
    useInCapacityPct: string;
}

export interface FilterParams {
    category?: string; // categoryName
    name?: string; // Name
    description?: string; // Description
    useInCapacity?: string; // useInCapacity
}
