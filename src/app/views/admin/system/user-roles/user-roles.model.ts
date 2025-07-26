export interface UserRoleVM {
    id: string;
    name: string;
    description: string;
    locations: string[];
    hierarchy: string;
    accessList?: string[];
}

export interface UserRole {
    UserTypeId: string;
    userRole: string;
    description: string;
    LocationId: string[];
    hierarchy: string;
    accessList?: string[];
}

export interface FilterParams {
    name?: string;
    description?: string;
    hierarchy?: number;
}

/**
 * Node for user role access item
 */
export class AccessNode {
    children: AccessNode[];
    item: string;
    id: string;
}

/** Flat user role access item node with expandable and level information */
export class FlatNode {
    id: string;
    item: string;
    level: number;
    expandable: boolean;
}
