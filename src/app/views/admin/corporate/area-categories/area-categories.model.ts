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

export interface FilterParams {
    name?: string; // Name
    description?: string; // Description
}
