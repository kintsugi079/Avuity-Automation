export interface SystemParamVM {
    id: string;
    name: string;
    value: string;
    description: string;
    group: string;
    groupId: string;
    readonly isUserEditable: boolean;
}

export interface SystemParam {
    SystemParameterId: string;
    SystemParameterGroupId: string;
    parameterName: string;
    parameterValue: string;
    parameterDesc: string;
    parameterGroupName: string;
    readonly isUserEditable: string;
}

export interface FilterParams {
    group?: string;
    name?: string;
    value?: string;
    description?: string;
}

export interface SystemParamGroup {
    SystemParameterGroupId: string;
    parameterGroupName: string;
}