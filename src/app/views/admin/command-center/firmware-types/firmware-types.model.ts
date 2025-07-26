export enum DeviceType {
    Sensor = 'Sensor',
    Gateway = 'Gateway'
}

export interface FirmwareType {
    FirmwareTypeId: string;
    FirmwareType: string;
    ClientId: string;
    Description: string;
    DeviceType: DeviceType;
}

export interface Firmware {
    FirmwareId: string;
    FirmwareTypeId: string;
    FirmwareLocation: string;
    ClientId: string;
    FirmwareType: string;
    DeviceType: DeviceType;
}

export interface Client {
    ClientId: string;
    ClientName: string;
}

export interface LoadOptions {
    loadFirmwares?: boolean;
    flow?: 'edit' | 'create' | 'delete';
    selection?: string;
}
