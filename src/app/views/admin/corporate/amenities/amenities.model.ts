export interface AmenityVM {
  id: string;
  name: string;
  description: string;
}

export interface Amenity {
  AmenityId: string;
  Name: string;
  Description: string;
}

export interface FilterParams {
  name?: string; // Name
  description?: string; // Description
}
