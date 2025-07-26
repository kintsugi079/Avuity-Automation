export interface department {
  DepartmentId : string;
  departmentName : string;
  departmentDesc : string;
  capacity : string;
  sqft : string;
  BusinessDivisionId: string;
  businessDivisionName: string;
}

export interface resData {
  items: department[];
  message: string;
  statusCode: number;
}
