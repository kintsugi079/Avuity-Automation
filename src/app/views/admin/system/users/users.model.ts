export interface UserVM {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  typeId: string;
  role: string;
  status: string;
  groupId: string;
  groupName: string;
  lastLogin: string;
  emergencyPersonnel?: string;
  utype?: string;
}

export interface User {
  UserId: string;
  username: string;
  firstName: string;
  lastName: string;
  email: string;
  UserTypeId: string;
  userRole: string;
  UserGroupId: string;
  userGroupName: string;
  status: string;
  last_login: string;
  emergencyPersonnel?: string;
}

export interface UserDetail extends User {
  company: string;
  optIn: string;
  picture: string;
  badge_number: string;
  favorites: string;
  access_token: string;
  unitOfTempInF: string;
  utype?: string;
}

export interface UserDetailVM extends UserVM {
  company: string;
  optIn: string;
  picture: string;
  badgeNumber: string;
  favorites: string;
  accessToken: string;
  unitOfTempInF: string;
  utype?: string;
}

export interface FilterParams {
  username?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  userRole?: string;
  emergencyPersonnel?: string;
  status?: string;
  last_login?: string;
}

export class QueryParams {
  page: number; // 1-based
  limit: number; // default 20
  is_export?: number;
  sort?: string; // sort column
  order?: string; // // sort direction
  filters?: FilterParams;

  constructor(isExport?: boolean) {
    if (isExport) {
      this.is_export = 1;
      return;
    }
    this.page = 1;
    this.limit = 10;
  }
}

export interface UserRole {
  userRole: string;
  UserTypeId?: string;
  description?: string;
  LocationId?: string;
  hierarchy?: string;
}

export interface BookingRestriction {
  UserGroupId: string;
  userGroupName: string;
}

export interface EmergencyPersonnel {
  type: string;
  value?: string;
}

export const emergencyPersonnels: EmergencyPersonnel[] = [
  {
    type: 'None'
  },
  {
    type: 'First Aider',
    value: '1'
  },
  {
    type: 'Fire Warden',
    value: '2'
  },
  {
    type: 'Both - First Aider and Fire Warden',
    value: '3'
  }
];
